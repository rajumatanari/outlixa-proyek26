package handler

import (
	"strconv"
	"strings"
	"time"

	"gorm.io/gorm"

	tu "outlixa/backend/internal/timeutil"
)

/* Kode-generator (port lib/kode-generator.ts).
   Pola: PREFIX-YYMM-00000 (PAD 5) & BRG-0001 (PAD 4) — nomor TERBESAR + 1. */

var nextKodeSpec = map[string]struct {
	prefix string
	tabel  string
	kolom  string
}{
	"jual":         {"JUAL", "outlixa_penjualan", "kd_tansaksi_jual"},
	"beli":         {"BELI", "outlixa_pembelian", "kd_tansaksi_beli"},
	"sup":          {"SUP", "outlixa_supplier", "kd_suplier"},
	"nyetok":       {"NYETOK", "outlixa_penyetokkan", "kd_penyetokkan"},
	"print_masuk":  {"PRN-M", "outlixa_historiprint_pemasukan", "kd_print_masuk"},
	"print_keluar": {"PRN-K", "outlixa_historiprint_pengeluaran", "kd_print_keluar"},
	"print_shift":  {"PRN-S", "outlixa_historiprint_gantishift", "kd_print_ganti_shift"},
}

// nextKode: PREFIX-YYMM-{max+1} unik per toko (PAD 5).
func (h *Handler) nextKode(jenis string, idToko int64, tx *gorm.DB) (string, error) {
	spec, ok := nextKodeSpec[jenis]
	if !ok {
		return "", gorm.ErrInvalidTransaction
	}
	db := h.DB
	if tx != nil {
		db = tx
	}
	ym := tu.WibYYMM(time.Now())
	pola := spec.prefix + "-" + ym + "-%"

	var kds []string
	if err := db.Table(spec.tabel).
		Select(spec.kolom).
		Where("id_toko = ? AND " + spec.kolom + " LIKE ?", idToko, pola).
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
	db := h.DB
	if tx != nil {
		db = tx
	}
	var kds []string
	if err := db.Table("outlixa_barang").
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
