// Package services: port lib/services/billing.ts — catatLog, buatInvoice,
// perpanjangLangganan, hitungUserToko. Pesan & semantik identik Node.
package services

import (
	"encoding/json"
	"errors"
	"strconv"
	"strings"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	"stronex/backend/internal/repository"
	tu "stronex/backend/internal/timeutil"
)

// LogAktivitas: catat saas_log_aktivitas (Fase 6.8).
func LogAktivitas(db *gorm.DB, actor, aksi string, detail map[string]any, tokoId *int64) error {
	raw, _ := json.Marshal(detail) // Node menyimpan map apa adanya; marshal default cukup
	row := repository.SaasLogAktivitas{
		IDToko:    tokoId,
		Actor:     actor,
		Aksi:      aksi,
		Detail:    raw,
		CreatedAt: tu.NowUTC(),
	}
	return db.Create(&row).Error
}

// HitungUserToko: jumlah pengguna toko.
func HitungUserToko(db *gorm.DB, tokoId int64) (int64, error) {
	var n int64
	err := db.Model(&repository.Pengguna{}).Where("id_toko = ?", tokoId).Count(&n).Error
	return n, err
}

// HasilInvoice hasil buatInvoice.
type HasilInvoice struct {
	NomorInvoice string  `json:"nomorInvoice"`
	Total        float64 `json:"total"`
	SudahAda     bool    `json:"sudahAda"`
}

// BuatInvoice: idempotent — satu invoice per toko per periode ("YYYY-MM").
func BuatInvoice(db *gorm.DB, tokoId int64, periode string) (HasilInvoice, error) {
	var hasil HasilInvoice
	err := db.Transaction(func(tx *gorm.DB) error {
		var id []int64
		if err := tx.Table("saas_toko").
			Clauses(clause.Locking{Strength: "UPDATE"}).
			Select("id").Where("id = ?", tokoId).Find(&id).Error; err != nil {
			return err
		}
		var e error
		hasil, e = buatInvoiceTx(tx, tokoId, periode)
		return e
	})
	return hasil, err
}

func buatInvoiceTx(db *gorm.DB, tokoId int64, periode string) (HasilInvoice, error) {
	type invRow struct {
		ID           int64  `gorm:"column:id"`
		NomorInvoice string `gorm:"column:nomor_invoice"`
		Total        string `gorm:"column:total"`
	}
	var ada []invRow
	if err := db.Table("saas_invoice").Select("id, nomor_invoice, total").
		Where("id_toko = ? AND periode = ?", tokoId, periode).Limit(1).Find(&ada).Error; err != nil {
		return HasilInvoice{}, err
	}
	if len(ada) > 0 {
		total, _ := strconv.ParseFloat(ada[0].Total, 64)
		return HasilInvoice{NomorInvoice: ada[0].NomorInvoice, Total: total, SudahAda: true}, nil
	}

	// Paket dari langganan terakhir (tgl_berakhir terjauh)
	var lrow []struct {
		IDLangganan int64  `gorm:"column:id_langganan"`
		Jumlah      string `gorm:"column:jumlah"`
	}
	if err := db.Table("saas_langganan").
		Select("saas_langganan.id AS id_langganan, saas_paket.harga_bulanan AS jumlah").
		Joins("INNER JOIN saas_paket ON saas_paket.id = saas_langganan.id_paket").
		Where("saas_langganan.id_toko = ?", tokoId).
		Order("saas_langganan.tgl_berakhir DESC").
		Limit(1).Find(&lrow).Error; err != nil {
		return HasilInvoice{}, err
	}
	if len(lrow) == 0 {
		return HasilInvoice{}, errors.New("Toko belum memiliki langganan/paket.")
	}
	jml, err := strconv.ParseFloat(lrow[0].Jumlah, 64)
	if err != nil {
		return HasilInvoice{}, err
	}

	now := time.Now()
	jatuhTempo := tu.WibDateString(now.Add(14 * 24 * time.Hour)) // +14 hari (WIB hari)
	var urutan int64
	if err := db.Model(&repository.SaasInvoice{}).Count(&urutan).Error; err != nil {
		return HasilInvoice{}, err
	}
	nomor := "INV-" + strings.ReplaceAll(periode, "-", "") + "-" + pad4(urutan+1)
	jumlah2 := fmtJumlah(jml)

	inv := repository.SaasInvoice{
		NomorInvoice: nomor,
		IDToko:       tokoId,
		IDLangganan:  &lrow[0].IDLangganan,
		Periode:      periode,
		Jumlah:       jumlah2,
		Total:        jumlah2,
		Status:       "UNPAID",
		JatuhTempo:   tu.DATE(jatuhTempo),
		DibuatPada:   tu.NowUTC(),
	}
	if err := db.Create(&inv).Error; err != nil {
		return HasilInvoice{}, err
	}
	return HasilInvoice{NomorInvoice: nomor, Total: jml, SudahAda: false}, nil
}

// PerpanjangLangganan: terakhir toko + N hari (dari batas lama bila masih aktif).
func PerpanjangLangganan(db *gorm.DB, tokoId int64, hari int) (map[string]string, error) {
	var lang []repository.SaasLangganan
	if err := db.Where("id_toko = ?", tokoId).Order("tgl_berakhir DESC").Find(&lang).Error; err != nil {
		return nil, err
	}
	if len(lang) == 0 {
		return nil, errors.New("Belum ada langganan untuk diperpanjang.")
	}
	l := lang[0]

	basis, err := tu.ParseUTCDayStart(string(l.TglBerakhir)) // moment startOf day
	if err != nil {
		return nil, err
	}
	sekarang := tu.StartOfWibDay(time.Now())
	if basis.Before(sekarang) {
		basis = sekarang
	}
	baru := basis.Add(time.Duration(hari) * 24 * time.Hour).UTC()
	tglBaru := baru.Format("2006-01-02")

	if err := db.Model(&repository.SaasLangganan{}).Where("id = ?", l.ID).
		Updates(map[string]any{"tgl_berakhir": tu.DATE(tglBaru), "status": "AKTIF"}).Error; err != nil {
		return nil, err
	}
	if err := db.Model(&repository.SaasToko{}).Where("id = ?", tokoId).
		Update("status", "AKTIF").Error; err != nil {
		return nil, err
	}
	return map[string]string{"tglBerakhirBaru": tglBaru}, nil
}

/* ---------- bantu ---------- */

func pad4(n int64) string {
	v := strconv.FormatInt(n, 10)
	for len(v) < 4 {
		v = "0" + v
	}
	return v
}

// fmtJumlah: toFixed(2) Node — dua desimal selalu.
func fmtJumlah(f float64) string {
	s := strconv.FormatFloat(f, 'f', -1, 64)
	if i := strings.Index(s, "."); i == -1 {
		return s + ".00"
	}
	// FormatFloat(-1) bisa menghasilkan banyak desimal; bulatkan 2
	r := strconv.FormatFloat(f, 'f', 2, 64)
	return r
}
