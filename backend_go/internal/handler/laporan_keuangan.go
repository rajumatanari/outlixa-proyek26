package handler

import (
	"errors"
	"math"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	tu "stronex/backend/internal/timeutil"
)

type laporanPengRow struct {
	Total  string `gorm:"column:total"`
	Jumlah int64  `gorm:"column:jumlah"`
}

type laporanMetodeRow struct {
	Metode string `gorm:"column:metode"`
	Total  string `gorm:"column:total"`
}

/*
GET /api/laporan/laba-rugi?dari=&sampai=

Ringkasan keuangan periode:
  - penjualan setelah diskon (sub_total header)
  - HPP dari snapshot harga_modal per baris detail
  - laba kotor
  - biaya operasional + laba bersih (bila tabel stronex_pengeluaran tersedia)
  - estimasi nilai persediaan (stok * harga modal saat ini)
  - ringkasan arus kas sederhana per metode bayar

Catatan: pembelian stok TIDAK dihitung sebagai beban laba rugi. Pembelian tetap
muncul di arus kas keluar karena alur saat ini belum menyimpan metode bayar.
*/
func (h *Handler) LaporanLabaRugi(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login."})
		return
	}
	tokoId := *p.TokoID

	boleh, err := h.cekIzin(tokoId, p.Grup, "nav_laporan_laba_rugi", "tampil")
	if err != nil {
		h.internalError(c, err)
		return
	}
	if !boleh {
		c.JSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Tidak punya akses laporan ini."})
		return
	}

	now := time.Now()
	dari, sampai, dariStr, sampaiStr, err := rentangLaporan(c, now)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Rentang tanggal tidak valid."})
		return
	}
	if dari.After(sampai) {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Tanggal awal tidak boleh melewati tanggal akhir."})
		return
	}

	/* ---- Penjualan setelah diskon ---- */
	var jual struct {
		Total  string `gorm:"column:total"`
		Jumlah int64  `gorm:"column:jumlah"`
		Qty    int64  `gorm:"column:qty"`
	}
	if err := h.DB.Table("stronex_penjualan").
		Select("coalesce(sum(sub_total),0) AS total, count(*) AS jumlah, coalesce(sum(total_qty),0) AS qty").
		Where("id_toko = ? AND tgl_wkt_transaksi >= ? AND tgl_wkt_transaksi <= ?", tokoId, dari, sampai).
		Scan(&jual).Error; err != nil {
		h.internalError(c, err)
		return
	}
	penjualanBersih, _ := parseFloatZero(jual.Total)

	/* ---- HPP dari snapshot modal per baris penjualan ---- */
	var hppRow struct {
		Hpp         string `gorm:"column:hpp"`
		ModalKosong int64  `gorm:"column:modal_kosong"`
		Detail      int64  `gorm:"column:detail"`
	}
	if err := h.DB.Table("stronex_penjualan_detail AS d").
		Select("coalesce(sum(d.qty * d.harga_modal),0) AS hpp, "+
			"coalesce(sum(CASE WHEN d.harga_modal = 0 THEN 1 ELSE 0 END),0) AS modal_kosong, "+
			"count(*) AS detail").
		Joins("JOIN stronex_penjualan AS p ON p.id = d.id_penjualan").
		Where("p.id_toko = ? AND d.id_toko = ? AND p.tgl_wkt_transaksi >= ? AND p.tgl_wkt_transaksi <= ?",
			tokoId, tokoId, dari, sampai).
		Scan(&hppRow).Error; err != nil {
		h.internalError(c, err)
		return
	}
	hpp, _ := parseFloatZero(hppRow.Hpp)
	labaKotor := penjualanBersih - hpp

	/* ---- Biaya operasional (opsional bila tabel belum di-push) ---- */
	var pengRow laporanPengRow
	biayaTersedia := true
	if err := h.DB.Table("stronex_pengeluaran").
		Select("coalesce(sum(nominal),0) AS total, count(*) AS jumlah").
		Where("id_toko = ? AND tanggal >= ? AND tanggal <= ?", tokoId, dariStr, sampaiStr).
		Scan(&pengRow).Error; err != nil {
		biayaTersedia = false
		pengRow = laporanPengRow{}
	}
	biayaOperasional, _ := parseFloatZero(pengRow.Total)

	var perKategori []struct {
		Kategori string `gorm:"column:kategori"`
		Total    string `gorm:"column:total"`
	}
	if biayaTersedia {
		if err := h.DB.Table("stronex_pengeluaran").
			Select("kategori, coalesce(sum(nominal),0) AS total").
			Where("id_toko = ? AND tanggal >= ? AND tanggal <= ?", tokoId, dariStr, sampaiStr).
			Group("kategori").Order("total DESC").Scan(&perKategori).Error; err != nil {
			biayaTersedia = false
		}
	}

	var labaBersih *float64

	/* ---- Estimasi nilai persediaan saat ini (bukan mutasi historis) ---- */
	var persediaan struct {
		Total string `gorm:"column:total"`
	}
	if err := h.DB.Table("stronex_barang AS b").
		Select("coalesce(sum(b.stok * coalesce(h.harga_modal,0)),0) AS total").
		Joins("LEFT JOIN (SELECT id_toko, id_barang, MAX(harga_modal) AS harga_modal FROM stronex_harga GROUP BY id_toko, id_barang) AS h ON h.id_barang = b.id AND h.id_toko = b.id_toko").
		Where("b.id_toko = ?", tokoId).
		Scan(&persediaan).Error; err != nil {
		h.internalError(c, err)
		return
	}
	nilaiPersediaan, _ := parseFloatZero(persediaan.Total)

	/* ---- Arus kas sederhana per metode bayar ---- */
	var masukMetode []laporanMetodeRow
	if err := h.DB.Table("stronex_penjualan").
		Select("jenis_pembayaran AS metode, coalesce(sum(sub_total),0) AS total").
		Where("id_toko = ? AND tgl_wkt_transaksi >= ? AND tgl_wkt_transaksi <= ?", tokoId, dari, sampai).
		Group("jenis_pembayaran").Order("total DESC").Scan(&masukMetode).Error; err != nil {
		h.internalError(c, err)
		return
	}

	var keluarMetode []laporanMetodeRow
	if biayaTersedia {
		if err := h.DB.Table("stronex_pengeluaran").
			Select("metode_bayar AS metode, coalesce(sum(nominal),0) AS total").
			Where("id_toko = ? AND tanggal >= ? AND tanggal <= ?", tokoId, dariStr, sampaiStr).
			Group("metode_bayar").Order("total DESC").Scan(&keluarMetode).Error; err != nil {
			biayaTersedia = false
		}
	}

	var beli struct {
		Total string `gorm:"column:total"`
	}
	if err := h.DB.Table("stronex_pembelian").
		Select("coalesce(sum(sub_total),0) AS total").
		Where("id_toko = ? AND tgl_wkt_transaksi >= ? AND tgl_wkt_transaksi <= ?", tokoId, dari, sampai).
		Scan(&beli).Error; err != nil {
		h.internalError(c, err)
		return
	}
	pembelianTotal, _ := parseFloatZero(beli.Total)

	if biayaTersedia {
		v := round2(labaKotor - biayaOperasional)
		labaBersih = &v
	}

	kasMasuk := penjualanBersih
	kasKeluar := pembelianTotal + biayaOperasional

	perKategoriGin := make([]gin.H, 0, len(perKategori))
	for _, r := range perKategori {
		v, _ := parseFloatZero(r.Total)
		perKategoriGin = append(perKategoriGin, gin.H{"kategori": r.Kategori, "total": round2(v)})
	}
	masukGin := metodeKeGin(masukMetode)
	keluarGin := metodeKeGin(keluarMetode)

	c.JSON(http.StatusOK, gin.H{
		"ok": true,
		"data": gin.H{
			"periode":                    gin.H{"dari": dariStr, "sampai": sampaiStr},
			"penjualanBersih":            round2(penjualanBersih),
			"hpp":                        round2(hpp),
			"labaKotor":                  round2(labaKotor),
			"biayaOperasional":           round2(biayaOperasional),
			"biayaTersedia":              biayaTersedia,
			"labaBersih":                 labaBersih,
			"jumlahTransaksiPenjualan":   jual.Jumlah,
			"jumlahTransaksiPengeluaran": pengRow.Jumlah,
			"hppLengkap":                 hppRow.ModalKosong == 0,
			"detailModalKosong":          hppRow.ModalKosong,
			"jumlahBarisDetail":          hppRow.Detail,
			"nilaiPersediaan":            round2(nilaiPersediaan),
			"biayaPerKategori":           perKategoriGin,
			"arusKas": gin.H{
				"kasMasuk":             round2(kasMasuk),
				"kasKeluar":            round2(kasKeluar),
				"selisih":              round2(kasMasuk - kasKeluar),
				"masukPerMetode":       masukGin,
				"keluarPerMetode":      keluarGin,
				"pembelianTanpaMetode": round2(pembelianTotal),
			},
			"dibuatPada": tu.FormatWibDDMMYYYYHHmm(now),
		},
	})
}

func rentangLaporan(c *gin.Context, now time.Time) (time.Time, time.Time, string, string, error) {
	dari := tu.StartOfWibMonth(now)
	sampai := tu.EndOfWibDay(now)
	if v := strings.TrimSpace(c.Query("dari")); v != "" {
		t, err := tu.ParseUTCDayStart(v)
		if err != nil {
			return time.Time{}, time.Time{}, "", "", err
		}
		dari = t
	}
	if v := strings.TrimSpace(c.Query("sampai")); v != "" {
		t, err := tu.ParseUTCDayEnd(v)
		if err != nil {
			return time.Time{}, time.Time{}, "", "", err
		}
		sampai = t
	}
	if dari.After(sampai) {
		return time.Time{}, time.Time{}, "", "", errors.New("rentang tidak valid")
	}
	return dari, sampai, tu.WibDateString(dari), tu.WibDateString(sampai), nil
}

func metodeKeGin(rows []laporanMetodeRow) []gin.H {
	out := make([]gin.H, 0, len(rows))
	for _, r := range rows {
		v, _ := parseFloatZero(r.Total)
		metode := strings.TrimSpace(r.Metode)
		if metode == "" {
			metode = "TANPA_METODE"
		}
		out = append(out, gin.H{"metode": metode, "total": round2(v)})
	}
	return out
}

func round2(v float64) float64 {
	return math.Round(v*100) / 100
}
