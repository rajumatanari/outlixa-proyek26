package handler

import (
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"stronex/backend/internal/repository"
	tu "stronex/backend/internal/timeutil"
)

/* GET /api/laporan/[jenis]?dari=&sampai= — port route.ts [jenis]. */

func (h *Handler) LaporanGet(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login."})
		return
	}
	tokoId := *p.TokoID

	jenis := c.Param("jenis")
	if jenis == "laba-rugi" {
		h.LaporanLabaRugi(c)
		return
	}
	if jenis != "penjualan" && jenis != "pembelian" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Jenis laporan tidak dikenal."})
		return
	}
	menuCode := "nav_laporan_pembelian"
	if jenis == "penjualan" {
		menuCode = "nav_laporan_penjualan"
	}
	boleh, err := h.cekIzin(tokoId, p.Grup, menuCode, "tampil")
	if err != nil {
		h.internalError(c, err)
		return
	}
	if !boleh {
		c.JSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Tidak punya akses laporan ini."})
		return
	}

	isJual := jenis == "penjualan"
	tabel, kolomTgl, kolomTotal := "stronex_penjualan", "tgl_wkt_transaksi", "sub_total"
	if !isJual {
		tabel = "stronex_pembelian"
	}

	sekarang := time.Now()
	totalAntara := func(dari, sampai time.Time) (float64, error) {
		var r []struct {
			T string `gorm:"column:t"`
		}
		err := h.DB.Table(tabel).
			Select("coalesce(sum("+kolomTotal+"),0) AS t").
			Where("id_toko = ? AND "+kolomTgl+" >= ? AND "+kolomTgl+" <= ?", tokoId, dari, sampai).
			Find(&r).Error
		if err != nil {
			return 0, err
		}
		return parseFloatZero(r[0].T)
	}

	harian, err := totalAntara(tu.StartOfWibDay(sekarang), tu.EndOfWibDay(sekarang))
	if err != nil {
		h.internalError(c, err)
		return
	}
	bulanan, err := totalAntara(tu.StartOfWibMonth(sekarang), tu.EndOfWibDayMonthly(sekarang))
	if err != nil {
		h.internalError(c, err)
		return
	}
	tahunan, err := totalAntara(tu.StartOfWibYear(sekarang), tu.EndOfWibYear(sekarang))
	if err != nil {
		h.internalError(c, err)
		return
	}

	var semua []struct {
		T string `gorm:"column:t"`
	}
	if err := h.DB.Table(tabel).Select("coalesce(sum("+kolomTotal+"),0) AS t").
		Where("id_toko = ?", tokoId).Find(&semua).Error; err != nil {
		h.internalError(c, err)
		return
	}
	seluruhnya, _ := parseFloatZero(semua[0].T)

	/* ---- Tren 12 bulan terakhir ---- */
	var rows12 []struct {
		Tgl   tu.DT  `gorm:"column:tgl"`
		Total string `gorm:"column:total"`
	}
	awal12 := tu.StartOfWibMonthMinus(sekarang, 11)
	if err := h.DB.Table(tabel).Select(kolomTgl+" AS tgl, "+kolomTotal+" AS total").
		Where("id_toko = ? AND "+kolomTgl+" >= ?", tokoId, awal12).
		Find(&rows12).Error; err != nil {
		h.internalError(c, err)
		return
	}
	perBulan := map[string]float64{}
	var keys []string
	for i := 11; i >= 0; i-- {
		base := tu.StartOfWibMonthMinus(sekarang, i)
		k := tu.WibYYYYMM(base) // label bulan pseudo-WIB (ShiftWIB internal)
		if _, ada := perBulan[k]; !ada {
			keys = append(keys, k)
		}
		perBulan[k] = 0
	}
	for _, r := range rows12 {
		if !r.Tgl.Set {
			continue
		}
		k := tu.ShiftWIB(r.Tgl.Time).Format("2006-01") // moment(r.tgl).tz(TZ)
		if _, ada := perBulan[k]; ada {
			v, _ := parseFloatZero(r.Total)
			perBulan[k] += v
		}
	}
	trenBulanan := make([]gin.H, 0, len(keys))
	for _, k := range keys {
		y, _ := strconv.Atoi(k[:4])
		m, _ := strconv.Atoi(k[5:7])
		v, _ := perBulan[k]
		trenBulanan = append(trenBulanan, gin.H{
			"label": tu.MonthLabel(y, time.Month(m)),
			"nilai": v,
		})
	}

	/* ---- Daftar transaksi rentang (default bulan berjalan) ---- */
	dariParam, sampaiParam := c.Query("dari"), c.Query("sampai")
	// Kolom diprefiks nama tabel: query pembelian JOIN stronex_supplier yang
	// juga punya kolom id_toko (tanpa prefiks → ambiguous column di MySQL).
	kondisi := tabel + ".id_toko = ?"
	args := []any{tokoId}
	if dariParam != "" {
		t, err2 := tu.ParseUTCDayStart(dariParam)
		if err2 == nil {
			kondisi += " AND " + tabel + "." + kolomTgl + " >= ?"
			args = append(args, t)
		}
	} else {
		kondisi += " AND " + tabel + "." + kolomTgl + " >= ?"
		args = append(args, tu.StartOfWibMonth(sekarang))
	}
	if sampaiParam != "" {
		t, err2 := tu.ParseUTCDayEnd(sampaiParam)
		if err2 == nil {
			kondisi += " AND " + tabel + "." + kolomTgl + " <= ?"
			args = append(args, t)
		}
	}

	// Total periode WAJIB dari agregasi SQL, bukan penjumlahan daftar yang
	// dibatasi 300 baris. Dipakai oleh ringkasan cetak PDF.
	var agregat struct {
		Total  string `gorm:"column:total"`
		Jumlah int64  `gorm:"column:jumlah"`
		Qty    int64  `gorm:"column:qty"`
	}
	if err := h.DB.Table(tabel).
		Select("coalesce(sum("+kolomTotal+"),0) AS total, count(*) AS jumlah, coalesce(sum(total_qty),0) AS qty").
		Where(kondisi, args...).Scan(&agregat).Error; err != nil {
		h.internalError(c, err)
		return
	}
	totalPeriode, _ := parseFloatZero(agregat.Total)

	type daftarRow struct {
		ID       int64   `gorm:"column:id"`
		Kode     string  `gorm:"column:kode"`
		Tgl      tu.DT   `gorm:"column:tgl"`
		TotalQty int     `gorm:"column:totalQty"`
		SubTotal string  `gorm:"column:subTotal"`
		Pihak    *string `gorm:"column:pihak"`
	}
	var daftarRaw []daftarRow
	orderKolom := tabel + "." + kolomTgl
	if isJual {
		err = h.DB.Table("stronex_penjualan").
			Select("id, kd_tansaksi_jual AS kode, tgl_wkt_transaksi AS tgl, total_qty AS totalQty, sub_total AS subTotal, jenis_pembayaran AS pihak").
			Where(kondisi, args...).Order(orderKolom + " DESC").Limit(300).Find(&daftarRaw).Error
	} else {
		err = h.DB.Table("stronex_pembelian").
			Select("stronex_pembelian.id AS id, stronex_pembelian.kd_tansaksi_beli AS kode, stronex_pembelian.tgl_wkt_transaksi AS tgl, "+
				"stronex_pembelian.total_qty AS totalQty, stronex_pembelian.sub_total AS subTotal, "+
				"coalesce(stronex_supplier.nama_suplier, 'Tanpa Supplier') AS pihak").
			Joins("LEFT JOIN stronex_supplier ON stronex_pembelian.id_suplier = stronex_supplier.id AND stronex_supplier.id_toko = stronex_pembelian.id_toko").
			Where(kondisi, args...).Order("stronex_pembelian.tgl_wkt_transaksi DESC").Limit(300).Find(&daftarRaw).Error
	}
	if err != nil {
		h.internalError(c, err)
		return
	}
	daftar := make([]gin.H, 0, len(daftarRaw))
	for _, d := range daftarRaw {
		pihak := any(nil)
		if d.Pihak != nil {
			pihak = *d.Pihak
			if pihak == nil || pihak == "" {
				pihak = "-"
			}
		} else {
			pihak = "-"
		}
		daftar = append(daftar, gin.H{
			"id": d.ID, "kode": d.Kode, "tgl": d.Tgl, "totalQty": d.TotalQty,
			"subTotal": d.SubTotal, "pihak": pihak,
		})
	}

	// Identitas toko untuk kop laporan cetak
	var identitas []repository.Identitas
	if err := h.DB.Where("id_toko = ?", tokoId).Find(&identitas).Error; err != nil {
		h.internalError(c, err)
		return
	}
	var namaIdent any
	if len(identitas) > 0 {
		namaIdent = identitas[0].Namatoko
	}

	c.JSON(http.StatusOK, gin.H{
		"ok": true,
		"data": gin.H{
			"ringkasan":       gin.H{"harian": harian, "bulanan": bulanan, "tahunan": tahunan, "seluruhnya": seluruhnya},
			"trenBulanan":     trenBulanan,
			"daftar":          daftar,
			"totalPeriode":    totalPeriode,
			"jumlahTransaksi": agregat.Jumlah,
			"qtyPeriode":      agregat.Qty,
			"daftarTerbatas":  agregat.Jumlah > int64(len(daftarRaw)),
			"identitas":       namaIdent,
			"dibuatPada":      tu.FormatWibDDMMYYYYHHmm(sekarang),
		},
	})
}

/* GET/POST /api/laporan/histori-print */

func (h *Handler) HistoriPrintGet(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login."})
		return
	}
	tokoId := *p.TokoID
	jenis := c.Query("jenis")
	if jenis == "" {
		jenis = "pemasukan"
	}
	var rows []any
	switch jenis {
	case "pemasukan":
		var rs []repository.HistoriPrintPemasukan
		if err := h.DB.Where("id_toko = ?", tokoId).Order("id DESC").Limit(100).Find(&rs).Error; err != nil {
			h.internalError(c, err)
			return
		}
		for _, r := range rs {
			rows = append(rows, r)
		}
	case "pengeluaran":
		var rs []repository.HistoriPrintPengeluaran
		if err := h.DB.Where("id_toko = ?", tokoId).Order("id DESC").Limit(100).Find(&rs).Error; err != nil {
			h.internalError(c, err)
			return
		}
		for _, r := range rs {
			rows = append(rows, r)
		}
	case "gantishift":
		var rs []repository.HistoriPrintGantiShift
		if err := h.DB.Where("id_toko = ?", tokoId).Order("id DESC").Limit(100).Find(&rs).Error; err != nil {
			h.internalError(c, err)
			return
		}
		for _, r := range rs {
			rows = append(rows, r)
		}
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": rows})
}

type inHistPrint struct {
	Jenis         string `json:"jenis"`
	DariTanggal   string `json:"dariTanggal"`
	SampaiTanggal string `json:"sampaiTanggal"`
}

func (h *Handler) HistoriPrintPost(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login."})
		return
	}
	tokoId := *p.TokoID
	var in inHistPrint
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.Jenis != "pemasukan" && in.Jenis != "pengeluaran" && in.Jenis != "gantishift" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}

	now := tu.NowUTC()
	user := p.NamaLengkap
	if in.Jenis == "gantishift" {
		var kd string
		err := h.DB.Transaction(func(tx *gorm.DB) error {
			var e error
			kd, e = h.nextKode("print_shift", tokoId, tx)
			if e != nil {
				return e
			}
			row := repository.HistoriPrintGantiShift{
				IDToko: tokoId, KdPrintShift: kd, TglWktPrint: now, UsernamePrint: &user,
			}
			return tx.Create(&row).Error
		})
		if err != nil {
			h.internalError(c, err)
			return
		}
		c.JSON(http.StatusOK, gin.H{"ok": true, "data": gin.H{"kode": kd, "tgl": isoMillis(now.Time)}})
		return
	}

	if in.DariTanggal == "" || in.SampaiTanggal == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Rentang tanggal wajib untuk cetak laporan."})
		return
	}

	if in.Jenis == "pemasukan" {
		var kd string
		err := h.DB.Transaction(func(tx *gorm.DB) error {
			var e error
			kd, e = h.nextKode("print_masuk", tokoId, tx)
			if e != nil {
				return e
			}
			row := repository.HistoriPrintPemasukan{
				IDToko: tokoId, KdPrintMasuk: kd, TglWktPrint: now, UsernamePrint: &user,
				DariTanggal: tu.DATE(in.DariTanggal), SampaiTanggal: tu.DATE(in.SampaiTanggal),
			}
			return tx.Create(&row).Error
		})
		if err != nil {
			h.internalError(c, err)
			return
		}
		c.JSON(http.StatusOK, gin.H{"ok": true, "data": gin.H{"kode": kd, "tgl": isoMillis(now.Time)}})
		return
	}

	var kd string
	err := h.DB.Transaction(func(tx *gorm.DB) error {
		var e error
		kd, e = h.nextKode("print_keluar", tokoId, tx)
		if e != nil {
			return e
		}
		row := repository.HistoriPrintPengeluaran{
			IDToko: tokoId, KdPrintKeluar: kd, TglWktPrint: now, UsernamePrint: &user,
			DariTanggal: tu.DATE(in.DariTanggal), SampaiTanggal: tu.DATE(in.SampaiTanggal),
		}
		return tx.Create(&row).Error
	})
	if err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": gin.H{"kode": kd, "tgl": isoMillis(now.Time)}})
}

/* ---------- bantu ---------- */

func parseFloatZero(s string) (float64, error) {
	if s == "" {
		return 0, nil
	}
	return strconv.ParseFloat(s, 64)
}

// isoMillis: milik moment/tgl.toISOString output (millis penting).
func isoMillis(t time.Time) string {
	return t.UTC().Format("2006-01-02T15:04:05.000Z")
}

var _ = strings.HasPrefix
