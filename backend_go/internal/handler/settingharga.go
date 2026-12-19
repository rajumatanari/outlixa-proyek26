package handler

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"stronex/backend/internal/repository"
	tu "stronex/backend/internal/timeutil"
)

/* lihat setting-harga route.ts — kontrak identik. */

func (h *Handler) SettingHargaGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	tokoId := g.TokoID
	lp := parseListQuery(c, 10, 100)

	kond := "stronex_barang.id_toko = ?"
	args := []any{tokoId}
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kond += " AND (stronex_barang.nama_barang LIKE ? OR stronex_barang.kd_barang LIKE ?)"
		args = append(args, pola, pola)
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.Barang{}).Where(kond, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}

	type rowJoin struct {
		IDBarang      int64   `gorm:"column:idBarang"`
		KdBarang      string  `gorm:"column:kdBarang"`
		NamaBarang    string  `gorm:"column:namaBarang"`
		Satuan        *string `gorm:"column:satuan"`
		HargaAktif    *string `gorm:"column:hargaAktif"`
		PotonganAktif *int    `gorm:"column:potonganAktif"`
		HargaModal    *string `gorm:"column:hargaModal"`
	}
	var rows []rowJoin
	qb := h.DB.Table("stronex_barang").
		Select("stronex_barang.id AS idBarang, stronex_barang.kd_barang AS kdBarang, stronex_barang.nama_barang AS namaBarang, "+
			"stronex_satuan.nama_satuan AS satuan, stronex_harga.harga_barang AS hargaAktif, "+
			"stronex_harga.potongan AS potonganAktif, stronex_harga.harga_modal AS hargaModal").
		Joins("LEFT JOIN stronex_satuan ON stronex_barang.kd_satuan = stronex_satuan.kd_satuan AND stronex_satuan.id_toko = stronex_barang.id_toko").
		Joins("LEFT JOIN stronex_harga ON stronex_harga.id_barang = stronex_barang.id AND stronex_harga.id_toko = ?", tokoId).
		Where(kond, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := qb.Order("stronex_barang.nama_barang ASC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}

	// Draft terbaru per barang
	var drafts []repository.HargaTemp
	if err := h.DB.Where("id_toko = ?", tokoId).
		Order("tgl_wkt_simpan DESC").Find(&drafts).Error; err != nil {
		h.internalError(c, err)
		return
	}
	draftTerbaru := map[int64]repository.HargaTemp{}
	for _, d := range drafts {
		if _, ada := draftTerbaru[d.IDBarang]; !ada {
			draftTerbaru[d.IDBarang] = d
		}
	}

	out := make([]gin.H, 0, len(rows))
	for _, r := range rows {
		hdrHarga := r.HargaAktif
		var draftHarga any = nil
		var draftPot any = nil
		var draftOleh any = nil
		var draftTgl any = nil
		if d, ada := draftTerbaru[r.IDBarang]; ada {
			draftHarga = d.HargaBarang
			draftPot = d.Potongan
			draftOleh = d.NamaPengguna
			t := d.TglWktSimpan
			if t.Set {
				draftTgl = t // json ISO millis
			}
		}
		out = append(out, gin.H{
			"idBarang": r.IDBarang, "kdBarang": r.KdBarang, "namaBarang": r.NamaBarang,
			"satuan": r.Satuan, "hargaAktif": hdrHarga, "potonganAktif": r.PotonganAktif,
			"hargaModal": r.HargaModal,
			"draftHarga": draftHarga, "draftPotongan": draftPot,
			"draftOleh": draftOleh, "draftTgl": draftTgl,
		})
	}
	keluarList(c, out, total, lp.Paged)
}

type inDraft struct {
	IDBarang    int64    `json:"idBarang"`
	HargaBarang *float64 `json:"hargaBarang"`
	Potongan    *int     `json:"potongan"`
}

/* PUT — simpan draft harga (hapus draft lama dulu). */
func (h *Handler) SettingHargaPut(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_setting_harga", "ubah")
	if !ok {
		return
	}
	tokoId := g.TokoID
	var in inDraft
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.IDBarang <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.HargaBarang == nil || *in.HargaBarang < 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Harga tidak boleh negatif"})
		return
	}
	if in.Potongan == nil || *in.Potongan < 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Potongan tidak boleh negatif"})
		return
	}
	if *in.Potongan > 100 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Potongan maksimal 100"})
	}

	err := h.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("id_toko = ? AND id_barang = ?", tokoId, in.IDBarang).
			Delete(&repository.HargaTemp{}).Error; err != nil {
			return err
		}
		var milik []int64
		if err := tx.Model(&repository.Barang{}).Select("id").
			Where("id = ? AND id_toko = ?", in.IDBarang, tokoId).
			Find(&milik).Error; err != nil {
			return err
		}
		if len(milik) == 0 {
			return errBarangTidak("Barang tidak ditemukan.")
		}
		var modal *string
		type modalRow struct {
			HargaModal string `gorm:"column:harga_modal"`
		}
		var mm []modalRow
		if err := tx.Model(&repository.Harga{}).Select("harga_modal").
			Where("id_barang = ? AND id_toko = ?", in.IDBarang, tokoId).
			Find(&mm).Error; err != nil {
			return err
		}
		if len(mm) > 0 {
			modal = &mm[0].HargaModal
		} else {
			zero := "0"
			modal = &zero
		}
		nilai := repository.HargaTemp{
			IDToko: tokoId, IDBarang: in.IDBarang,
			HargaBarang: fmtFixed2(*in.HargaBarang), HargaModal: *modal,
			Potongan: *in.Potongan, NamaPengguna: &g.Grup,
			TglWktSimpan: tu.NowUTC(),
		}
		return tx.Create(&nilai).Error
	})
	if err != nil {
		pesan := "Gagal menyimpan draft."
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

/* PATCH — terapkan draft → harga aktif + histori. */
func (h *Handler) SettingHargaPatch(c *gin.Context) {
	if _, ok := h.guardAksi(c, "nav_setting_harga", "ubah"); !ok {
		return
	}
	gToko := h.tokoCtx(c)
	var in inDraft
	if err := c.ShouldBindJSON(&in); err != nil || in.IDBarang <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	idBarang := in.IDBarang

	err := h.DB.Transaction(func(tx *gorm.DB) error {
		var drafts []repository.HargaTemp
		if err := tx.Where("id_toko = ? AND id_barang = ?", gToko, idBarang).
			Order("tgl_wkt_simpan DESC").Find(&drafts).Error; err != nil {
			return err
		}
		if len(drafts) == 0 {
			return errBarangTidak("Tidak ada draft untuk diterapkan.")
		}
		draft := drafts[0]

		var aktif []repository.Harga
		if err := tx.Where("id_barang = ? AND id_toko = ?", idBarang, gToko).
			Find(&aktif).Error; err != nil {
			return err
		}
		hargaModal := "0"
		if len(aktif) > 0 {
			hargaModal = aktif[0].HargaModal
			if err := tx.Model(&repository.Harga{}).Where("id = ? AND id_toko = ?", aktif[0].ID, gToko).
				Updates(map[string]any{"harga_barang": draft.HargaBarang, "potongan": draft.Potongan}).Error; err != nil {
				return err
			}
		} else {
			hr := repository.Harga{IDToko: gToko, IDBarang: idBarang, HargaBarang: draft.HargaBarang, Potongan: draft.Potongan, HargaModal: draft.HargaModal}
			if err := tx.Create(&hr).Error; err != nil {
				return err
			}
			hargaModal = draft.HargaModal
		}

		// Histori penetapan (pola lama)
		hh := repository.HistoriHarga{
			IDToko: gToko, IDBarang: idBarang, TglPenetappan: tu.NowUTC(),
			HargaModal: hargaModal, HargaJual: draft.HargaBarang, Disc: draft.Potongan,
		}
		if err := tx.Create(&hh).Error; err != nil {
			return err
		}

		return tx.Where("id_toko = ? AND id_barang = ?", gToko, idBarang).
			Delete(&repository.HargaTemp{}).Error
	})
	if err != nil {
		pesan := "Gagal menerapkan harga."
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

var _ = strings.TrimSpace
var _ = strconv.Itoa
