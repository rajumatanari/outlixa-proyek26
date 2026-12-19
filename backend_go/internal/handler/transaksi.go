package handler

import (
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"stronex/backend/internal/repository"
	tu "stronex/backend/internal/timeutil"
)

/* ---------- Penjualan ---------- */

type itemJual struct {
	IDBarang int64 `json:"idBarang"`
	Qty      int   `json:"qty"`
	Disc     *int  `json:"disc"`
}

type bodyJual struct {
	Items       []itemJual `json:"items"`
	YangDibayar *float64   `json:"yangDibayar"`
	JenisBayar  *string    `json:"jenisPembayaran"`
	Deskripsi   *string    `json:"deskripsi"`
}

func (h *Handler) PenjualanPost(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_penjualan", "simpan")
	if !ok {
		return
	}
	tokoId := g.TokoID

	var in bodyJual
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	// zod: items min(1,"Keranjang masih kosong")…
	if len(in.Items) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Keranjang masih kosong"})
		return
	}
	for _, it := range in.Items {
		if it.IDBarang <= 0 || it.Qty <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		if it.Disc != nil && (*it.Disc < 0 || *it.Disc > 100) {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
	}
	if in.YangDibayar == nil || *in.YangDibayar < 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	jenis := "TUNAI"
	if in.JenisBayar != nil && *in.JenisBayar != "" {
		jenis = strings.TrimSpace(*in.JenisBayar)
	}
	if jenis != "TUNAI" && jenis != "QRIS" && jenis != "TRANSFER" && jenis != "DEBIT" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	deskripsi := ""
	if in.Deskripsi != nil {
		d := strings.TrimSpace(*in.Deskripsi)
		if len(d) > 255 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(255)})
			return
		}
		if d != "" {
			deskripsi = d
		}
	}

	type hasilOut struct {
		Kode      string  `json:"kode"`
		SubTotal  float64 `json:"subTotal"`
		Kembalian float64 `json:"kembalian"`
	}
	var hasil hasilOut

	err := h.DB.Transaction(func(tx *gorm.DB) error {
		if err := kunciToko(tx, tokoId); err != nil {
			return err
		}
		// Harga aktif & stok tiap barang (scope toko)
		type infoBrg struct {
			ID         int64   `gorm:"column:id"`
			Nama       string  `gorm:"column:nama"`
			Stok       int     `gorm:"column:stok"`
			Harga      *string `gorm:"column:harga"`
			HargaModal *string `gorm:"column:harga_modal"`
			Potongan   *int    `gorm:"column:potongan"`
		}
		info := map[int64]*infoBrg{}
		for _, it := range in.Items {
			if _, ada := info[it.IDBarang]; ada {
				continue
			}
			type out struct {
				Nama       string  `gorm:"column:nama"`
				Stok       int     `gorm:"column:stok"`
				Harga      *string `gorm:"column:harga"`
				HargaModal *string `gorm:"column:harga_modal"`
				Potongan   *int    `gorm:"column:potongan"`
			}
			var o []out
			if err := tx.Table("stronex_barang").
				Select("stronex_barang.nama_barang AS nama, stronex_barang.stok AS stok, stronex_harga.harga_barang AS harga, stronex_harga.harga_modal AS harga_modal, stronex_harga.potongan AS potongan").
				Joins("LEFT JOIN stronex_harga ON stronex_harga.id_barang = stronex_barang.id AND stronex_harga.id_toko = ?", tokoId).
				Where("stronex_barang.id = ? AND stronex_barang.id_toko = ?", it.IDBarang, tokoId).
				Limit(1).Find(&o).Error; err != nil {
				return err
			}
			if len(o) == 0 {
				return errBarangTidak("Barang #" + itoa64(it.IDBarang) + " tidak ditemukan.")
			}
			info[it.IDBarang] = &infoBrg{ID: it.IDBarang, Nama: o[0].Nama, Stok: o[0].Stok, Harga: o[0].Harga, HargaModal: o[0].HargaModal, Potongan: o[0].Potongan}
		}

		// Validasi stok agregat per barang
		need := map[int64]int{}
		for _, it := range in.Items {
			need[it.IDBarang] += it.Qty
		}
		for idB, qtyTotal := range need {
			b := info[idB]
			if b.Stok < qtyTotal {
				return errBarangTidak(`Stok "` + b.Nama + `" tidak cukup (tersedia ` + strconv.Itoa(b.Stok) + `, butuh ` + strconv.Itoa(qtyTotal) + `).`)
			}
		}

		now := tu.NowUTC()
		kd, err := h.nextKode("jual", tokoId, tx)
		if err != nil {
			return err
		}

		subTotal := 0.0
		totalQty := 0
		desk := deskripsi
		header := repository.Penjualan{
			IDToko: tokoId, KdTansaksiJual: kd, TglWktTransaksi: now,
			Deskripsi: ptrNilEmpty(desk), UsernameTransaksi: &g.NamaPengguna,
			JenisPembayaran: jenis,
			YangDibayar:     fmtFixed2(*in.YangDibayar),
			SubTotal:        "0.00", Kembalian: "0.00", // kolom default Node (omitted → DB default)
		}
		if err := tx.Create(&header).Error; err != nil {
			return err
		}

		for _, it := range in.Items {
			b := info[it.IDBarang]
			harga, _ := strconv.ParseFloat(sOrZero(b.Harga), 64)
			disc := 0
			if it.Disc != nil {
				disc = *it.Disc
			} else if b.Potongan != nil {
				disc = *b.Potongan
			}
			bruto := harga * float64(it.Qty)
			hargaDisc := bruto * float64(disc) / 100
			total := bruto - hargaDisc
			subTotal += total
			totalQty += it.Qty

			hargaModal := 0.0
			if b.HargaModal != nil {
				hargaModal, _ = strconv.ParseFloat(*b.HargaModal, 64)
			}

			detail := repository.PenjualanDetail{
				IDToko: tokoId, IDPenjualan: header.ID, KdTansaksiJual: &kd,
				IDBarang: it.IDBarang, HargaModal: fmtFixed2(hargaModal),
				HargaJual: fmtFixed2(harga), Qty: it.Qty, Disc: disc,
				HargaDisc: fmtFixed2(hargaDisc), TotalHargaJual: fmtFixed2(total),
				NamaPengguna: &g.NamaPengguna, TglWaktuInput: now,
			}
			if err := tx.Create(&detail).Error; err != nil {
				return err
			}
			hasilUpdate := tx.Model(&repository.Barang{}).
				Where("id = ? AND id_toko = ? AND stok >= ?", it.IDBarang, tokoId, it.Qty).
				UpdateColumn("stok", gorm.Expr("stok - ?", it.Qty))
			if hasilUpdate.Error != nil {
				return hasilUpdate.Error
			}
			if hasilUpdate.RowsAffected == 0 {
				return errBarangTidak(`Stok "` + b.Nama + `" tidak cukup.`)
			}
		}

		kembalian := *in.YangDibayar - subTotal
		if kembalian < 0 {
			kembalian = 0 // Math.max(yangDibayar - subTotal, 0)
		}
		if err := tx.Model(&repository.Penjualan{}).Where("id = ?", header.ID).
			Updates(map[string]any{
				"total_qty": totalQty,
				"sub_total": fmtFixed2(subTotal),
				"kembalian": fmtFixed2(kembalian),
			}).Error; err != nil {
			return err
		}
		hasil = hasilOut{Kode: kd, SubTotal: subTotal, Kembalian: kembalian}
		return nil
	})
	if err != nil {
		pesan := "Gagal menyimpan penjualan."
		if m, ok := err.(errBarang); ok {
			pesan = m.msg
		} else {
			logErr(err)
		}
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": hasil})
}

type errBarang struct{ msg string }

func (e errBarang) Error() string   { return e.msg }
func errBarangTidak(m string) error { return errBarang{msg: m} }

func (h *Handler) PenjualanGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	kondisi := "id_toko = ?"
	args := []any{g.TokoID}
	lp := parseListQuery(c, 10, 100)
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kondisi += " AND (kd_tansaksi_jual LIKE ? OR username_transaksi LIKE ? OR deskripsi LIKE ?)"
		args = append(args, pola, pola, pola)
	}
	dari, sampai := c.Query("dari"), c.Query("sampai")
	if dari != "" {
		t, err := tu.ParseUTCDayStart(dari)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		kondisi += " AND tgl_wkt_transaksi >= ?"
		args = append(args, t)
	}
	if sampai != "" {
		t, err := tu.ParseUTCDayEnd(sampai)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		kondisi += " AND tgl_wkt_transaksi <= ?"
		args = append(args, t)
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.Penjualan{}).Where(kondisi, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []repository.Penjualan
	qb := h.DB.Where(kondisi, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	} else {
		qb = qb.Limit(200)
	}
	if err := qb.Order("id DESC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	keluarList(c, rows, total, lp.Paged)
}

func (h *Handler) PenjualanDelete(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_hapus_penjualan", "hapus")
	if !ok {
		return
	}
	tokoId := g.TokoID
	id, _ := strconv.ParseInt(c.Query("id"), 10, 64)
	if id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}

	err := h.DB.Transaction(func(tx *gorm.DB) error {
		if err := kunciToko(tx, tokoId); err != nil {
			return err
		}
		var header []repository.Penjualan
		if err := tx.Where("id = ? AND id_toko = ?", id, tokoId).Find(&header).Error; err != nil {
			return err
		}
		if len(header) == 0 {
			return errBarangTidak("Transaksi tidak ditemukan.")
		}
		var details []repository.PenjualanDetail
		if err := tx.Where("id_penjualan = ? AND id_toko = ?", id, tokoId).Find(&details).Error; err != nil {
			return err
		}
		for _, d := range details {
			if err := tx.Model(&repository.Barang{}).
				Where("id = ? AND id_toko = ?", d.IDBarang, tokoId).
				UpdateColumn("stok", gorm.Expr("stok + ?", d.Qty)).Error; err != nil {
				return err
			}
		}
		return tx.Where("id = ? AND id_toko = ?", id, tokoId).Delete(&repository.Penjualan{}).Error
	})
	if err != nil {
		pesan := "Gagal menghapus transaksi."
		if m, ok := err.(errBarang); ok {
			pesan = m.msg
		} else {
			logErr(err)
		}
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- Pembelian ---------- */

type itemBeli struct {
	IDBarang  int64    `json:"idBarang"`
	Qty       int      `json:"qty"`
	HargaBeli *float64 `json:"hargaBeli"`
	Disc      *int     `json:"disc"`
}

type bodyBeli struct {
	IDSuplier *int64     `json:"idSuplier"`
	Items     []itemBeli `json:"items"`
	Deskripsi *string    `json:"deskripsi"`
}

func (h *Handler) PembelianPost(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_pembelian", "simpan")
	if !ok {
		return
	}
	tokoId := g.TokoID
	var in bodyBeli
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if len(in.Items) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Minimal satu item pembelian"})
		return
	}
	for _, it := range in.Items {
		if it.IDBarang <= 0 || it.Qty <= 0 || it.HargaBeli == nil || *it.HargaBeli < 0 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		if it.Disc != nil && (*it.Disc < 0 || *it.Disc > 100) {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
	}
	deskripsi := ""
	if in.Deskripsi != nil {
		d := strings.TrimSpace(*in.Deskripsi)
		if len(d) > 255 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(255)})
			return
		}
		if d != "" {
			deskripsi = d
		}
	}
	if in.IDSuplier != nil {
		if *in.IDSuplier <= 0 {
			in.IDSuplier = nil
		} else {
			var ada []int64
			if err := h.DB.Model(&repository.Supplier{}).Select("id").
				Where("id = ? AND id_toko = ?", *in.IDSuplier, tokoId).Find(&ada).Error; err != nil {
				h.internalError(c, err)
				return
			}
			if len(ada) == 0 {
				c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Supplier tidak ditemukan."})
				return
			}
		}
	}

	type hasilOut struct {
		Kode     string  `json:"kode"`
		SubTotal float64 `json:"subTotal"`
	}
	var hasil hasilOut

	err := h.DB.Transaction(func(tx *gorm.DB) error {
		if err := kunciToko(tx, tokoId); err != nil {
			return err
		}
		now := tu.NowUTC()
		kd, err := h.nextKode("beli", tokoId, tx)
		if err != nil {
			return err
		}
		subTotal := 0.0
		totalQty := 0

		header := repository.Pembelian{
			IDToko: tokoId, KdTansaksiBeli: kd, TglWktTransaksi: now,
			Deskripsi: ptrNilEmpty(deskripsi), IDSuplier: in.IDSuplier,
			UsernameTransaksi: &g.NamaPengguna,
			SubTotal:          "0.00", YangDibayar: "0.00", Kembalian: "0.00", // default Node
		}
		if err := tx.Create(&header).Error; err != nil {
			return err
		}

		for _, it := range in.Items {
			var ada []int64
			if err := tx.Model(&repository.Barang{}).Select("id").
				Where("id = ? AND id_toko = ?", it.IDBarang, tokoId).Find(&ada).Error; err != nil {
				return err
			}
			if len(ada) == 0 {
				return errBarangTidak("Barang #" + itoa64(it.IDBarang) + " tidak ditemukan.")
			}

			disc := 0
			if it.Disc != nil {
				disc = *it.Disc
			}
			bruto := *it.HargaBeli * float64(it.Qty)
			hargaDisc := bruto * float64(disc) / 100
			total := bruto - hargaDisc
			subTotal += total
			totalQty += it.Qty

			detail := repository.PembelianDetail{
				IDToko: tokoId, IDPembelian: header.ID, KdTansaksiBeli: &kd,
				IDBarang: it.IDBarang, HargaBeli: fmtFixed2(*it.HargaBeli),
				Qty: it.Qty, Disc: disc,
				HargaDisc: fmtFixed2(hargaDisc), TotalHargaBeli: fmtFixed2(total),
				NamaPengguna: &g.NamaPengguna, TglWaktuInput: now,
			}
			if err := tx.Create(&detail).Error; err != nil {
				return err
			}

			// Stok bertambah (alur lama)
			if err := tx.Model(&repository.Barang{}).
				Where("id = ? AND id_toko = ?", it.IDBarang, tokoId).
				UpdateColumn("stok", gorm.Expr("stok + ?", it.Qty)).Error; err != nil {
				return err
			}

			// Sinkron harga modal: upsert stronex_harga
			type hRow struct {
				ID int64 `gorm:"column:id"`
			}
			var hargaAda []hRow
			if err := tx.Model(&repository.Harga{}).Select("id").
				Where("id_barang = ? AND id_toko = ?", it.IDBarang, tokoId).
				Find(&hargaAda).Error; err != nil {
				return err
			}
			if len(hargaAda) > 0 {
				if err := tx.Model(&repository.Harga{}).
					Where("id = ? AND id_toko = ?", hargaAda[0].ID, tokoId).
					Update("harga_modal", fmtFixed2(*it.HargaBeli)).Error; err != nil {
					return err
				}
			} else {
				hr := repository.Harga{IDToko: tokoId, IDBarang: it.IDBarang, HargaBarang: "0", Potongan: 0, HargaModal: fmtFixed2(*it.HargaBeli)}
				if err := tx.Create(&hr).Error; err != nil {
					return err
				}
			}
		}

		if err := tx.Model(&repository.Pembelian{}).Where("id = ?", header.ID).
			Updates(map[string]any{
				"total_qty":    totalQty,
				"sub_total":    fmtFixed2(subTotal),
				"yang_dibayar": fmtFixed2(subTotal),
			}).Error; err != nil {
			return err
		}
		hasil = hasilOut{Kode: kd, SubTotal: subTotal}
		return nil
	})
	if err != nil {
		pesan := "Gagal menyimpan pembelian."
		if m, ok := err.(errBarang); ok {
			pesan = m.msg
		} else {
			logErr(err)
		}
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	// Flag agar frontend menyarankan review Setting Harga
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": hasil, "saranReviewHarga": true})
}

func (h *Handler) PembelianGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	kondisi := "id_toko = ?"
	args := []any{g.TokoID}
	lp := parseListQuery(c, 10, 100)
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kondisi += " AND (kd_tansaksi_beli LIKE ? OR username_transaksi LIKE ? OR deskripsi LIKE ?)"
		args = append(args, pola, pola, pola)
	}
	dari, sampai := c.Query("dari"), c.Query("sampai")
	if dari != "" {
		t, err := tu.ParseUTCDayStart(dari)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		kondisi += " AND tgl_wkt_transaksi >= ?"
		args = append(args, t)
	}
	if sampai != "" {
		t, err := tu.ParseUTCDayEnd(sampai)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		kondisi += " AND tgl_wkt_transaksi <= ?"
		args = append(args, t)
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.Pembelian{}).Where(kondisi, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []repository.Pembelian
	qb := h.DB.Where(kondisi, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	} else {
		qb = qb.Limit(200)
	}
	if err := qb.Order("id DESC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	keluarList(c, rows, total, lp.Paged)
}

func (h *Handler) PembelianDelete(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_hapus_pembelian", "hapus")
	if !ok {
		return
	}
	tokoId := g.TokoID
	id, _ := strconv.ParseInt(c.Query("id"), 10, 64)
	if id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}
	err := h.DB.Transaction(func(tx *gorm.DB) error {
		if err := kunciToko(tx, tokoId); err != nil {
			return err
		}
		var header []repository.Pembelian
		if err := tx.Where("id = ? AND id_toko = ?", id, tokoId).Find(&header).Error; err != nil {
			return err
		}
		if len(header) == 0 {
			return errBarangTidak("Transaksi tidak ditemukan.")
		}
		var details []repository.PembelianDetail
		if err := tx.Where("id_pembelian = ? AND id_toko = ?", id, tokoId).Find(&details).Error; err != nil {
			return err
		}
		for _, d := range details {
			if err := tx.Model(&repository.Barang{}).
				Where("id = ? AND id_toko = ?", d.IDBarang, tokoId).
				UpdateColumn("stok", gorm.Expr("stok - ?", d.Qty)).Error; err != nil {
				return err
			}
		}
		return tx.Where("id = ? AND id_toko = ?", id, tokoId).Delete(&repository.Pembelian{}).Error
	})
	if err != nil {
		pesan := "Gagal menghapus transaksi."
		if m, ok := err.(errBarang); ok {
			pesan = m.msg
		} else {
			logErr(err)
		}
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- Penyetokkan ---------- */

type bodyNyetok struct {
	Items []struct {
		IDBarang int64 `json:"idBarang"`
		Qty      int   `json:"qty"`
	} `json:"items"`
}

func (h *Handler) PenyetokkanPost(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_penyetokkan", "simpan")
	if !ok {
		return
	}
	tokoId := g.TokoID
	var in bodyNyetok
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if len(in.Items) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Minimal satu item penyetokan"})
		return
	}
	for _, it := range in.Items {
		if it.IDBarang <= 0 || it.Qty <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
	}

	type hasilOut struct {
		Kode         string `json:"kode"`
		TotalInputan int    `json:"totalInputan"`
	}
	var hasil hasilOut

	err := h.DB.Transaction(func(tx *gorm.DB) error {
		if err := kunciToko(tx, tokoId); err != nil {
			return err
		}
		now := tu.NowUTC()
		kd, err := h.nextKode("nyetok", tokoId, tx)
		if err != nil {
			return err
		}
		header := repository.Penyetokkan{
			IDToko: tokoId, KdPenyetokkan: kd, TglWktNyetok: now,
			UsernameNyetok: &g.Grup,
		}
		if err := tx.Create(&header).Error; err != nil {
			return err
		}

		total := 0
		for _, it := range in.Items {
			var stokRow []int
			if err := tx.Model(&repository.Barang{}).Select("stok").
				Where("id = ? AND id_toko = ?", it.IDBarang, tokoId).Find(&stokRow).Error; err != nil {
				return err
			}
			if len(stokRow) == 0 {
				return errBarangTidak("Barang #" + itoa64(it.IDBarang) + " tidak ditemukan.")
			}
			tersisa := stokRow[0]
			totalStok := tersisa + it.Qty

			detail := repository.PenyetokkanDetail{
				IDToko: tokoId, IDPenyetokkan: header.ID, KdPenyetokkan: &kd,
				IDBarang: it.IDBarang, Qty: it.Qty,
				StokTersisa: tersisa, TotalStok: totalStok,
				NamaPengguna: &g.NamaPengguna, TglWktInput: now,
			}
			if err := tx.Create(&detail).Error; err != nil {
				return err
			}
			if err := tx.Model(&repository.Barang{}).
				Where("id = ? AND id_toko = ?", it.IDBarang, tokoId).
				UpdateColumn("stok", gorm.Expr("stok + ?", it.Qty)).Error; err != nil {
				return err
			}
			total += it.Qty
		}

		if err := tx.Model(&repository.Penyetokkan{}).Where("id = ?", header.ID).
			Update("total_inputan_nyetok", total).Error; err != nil {
			return err
		}
		hasil = hasilOut{Kode: kd, TotalInputan: total}
		return nil
	})
	if err != nil {
		pesan := "Gagal menyimpan penyetokan."
		if m, ok := err.(errBarang); ok {
			pesan = m.msg
		} else {
			logErr(err)
		}
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": hasil})
}

func (h *Handler) PenyetokkanGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	var rows []repository.Penyetokkan
	if err := h.DB.Where("id_toko = ?", g.TokoID).Order("id DESC").Limit(100).Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": rows})
}

/* ---------- bantu ---------- */

func fmtFixed2(f float64) string {
	// toFixed(2) — pembulatan Node银行家? JS toFixed rounds half away? gunakan sprintf sirka 2
	return strconv.FormatFloat(f, 'f', 2, 64)
}

func sOrZero(p *string) string {
	if p == nil || *p == "" {
		return "0"
	}
	return *p
}

func logErr(err error) { log.Printf("internal: %v", err) }

var _ = time.Now
