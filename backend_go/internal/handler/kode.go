package handler

import (
	"strconv"
	"strings"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	tu "stronex/backend/internal/timeutil"
)

/* Kode-generator (port lib/kode-generator.ts).
   Pola: PREFIX-YYMM-00000 (PAD 5) & BRG-0001 (PAD 4) — nomor TERBESAR + 1. */

var nextKodeSpec = map[string]struct {
	prefix string
	tabel  string
	kolom  string
}{
	"jual":         {"JUAL", "stronex_penjualan", "kd_tansaksi_jual"},
	"beli":         {"BELI", "stronex_pembelian", "kd_tansaksi_beli"},
	"sup":          {"SUP", "stronex_supplier", "kd_suplier"},
	"nyetok":       {"NYETOK", "stronex_penyetokkan", "kd_penyetokkan"},
	"print_masuk":  {"PRN-M", "stronex_historiprint_pemasukan", "kd_print_masuk"},
	"print_keluar": {"PRN-K", "stronex_historiprint_pengeluaran", "kd_print_keluar"},
	"print_shift":  {"PRN-S", "stronex_historiprint_gantishift", "kd_print_ganti_shift"},
}

// kunciToko: serialisasi operasi yang menghasilkan kode/stok per toko.
func kunciToko(tx *gorm.DB, idToko int64) error {
	var id []int64
	return tx.Table("saas_toko").
		Clauses(clause.Locking{Strength: "UPDATE"}).
		Select("id").Where("id = ?", idToko).Find(&id).Error
}

// nextKode: PREFIX-YYMM-{max+1} unik per toko (PAD 5).
func (h *Handler) nextKode(jenis string, idToko int64, tx *gorm.DB) (string, error) {
	if _, ok := nextKodeSpec[jenis]; !ok {
		return "", gorm.ErrInvalidTransaction
	}
	if tx == nil {
		var kode string
		err := h.DB.Transaction(func(t *gorm.DB) error {
			var e error
			kode, e = h.nextKode(jenis, idToko, t)
			return e
		})
		return kode, err
	}
	spec := nextKodeSpec[jenis]
	db := tx
	if err := kunciToko(db, idToko); err != nil {
		return "", err
	}
	ym := tu.WibYYMM(time.Now())
	pola := spec.prefix + "-" + ym + "-%"

	var kds []string
	if err := db.Table(spec.tabel).
		Select(spec.kolom).
		Where("id_toko = ? AND "+spec.kolom+" LIKE ?", idToko, pola).
		Find(&kds).Error; err != nil {
		return "", err
	}

	max := 0
	for _, kd := range kds {
		arr := strings.Split(kd, "-")
		tail := arr[len(arr)-1]
		if n, err := strconv.Atoi(tail); err == nil && n > max {
			max = n
		}
	}
	return spec.prefix + "-" + ym + "-" + pad5(max+1), nil
}

// nextKodeBarang: BRG-{max+1} unik per toko (PAD 4).
func (h *Handler) nextKodeBarang(idToko int64, tx *gorm.DB) (string, error) {
	if tx == nil {
		var kode string
		err := h.DB.Transaction(func(t *gorm.DB) error {
			var e error
			kode, e = h.nextKodeBarang(idToko, t)
			return e
		})
		return kode, err
	}
	db := tx
	if err := kunciToko(db, idToko); err != nil {
		return "", err
	}
	var kds []string
	if err := db.Table("stronex_barang").
		Select("kd_barang").
		Where("id_toko = ? AND kd_barang LIKE ?", idToko, "BRG-%").
		Find(&kds).Error; err != nil {
		return "", err
	}
	max := 0
	for _, kd := range kds {
		if n, err := strconv.Atoi(strings.TrimPrefix(kd, "BRG-")); err == nil && n > max {
			max = n
		}
	}
	return "BRG-" + pad4(max+1), nil
}

func pad5(n int) string {
	v := strconv.Itoa(n)
	for len(v) < 5 {
		v = "0" + v
	}
	return v
}

func pad4(n int) string {
	v := strconv.Itoa(n)
	for len(v) < 4 {
		v = "0" + v
	}
	return v
}
