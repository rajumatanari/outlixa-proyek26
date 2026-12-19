package handler

import (
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"stronex/backend/internal/repository"
	tu "stronex/backend/internal/timeutil"
)

/*
CRUD biaya operasional (stronex_pengeluaran) untuk laporan laba bersih.
Semua data dibatasi id_toko dari sesi dan mengikuti izin menu nav_pengeluaran.
*/

type bodyPengeluaran struct {
	ID          int64    `json:"id"`
	Tanggal     string   `json:"tanggal"`
	Kategori    string   `json:"kategori"`
	Nominal     *float64 `json:"nominal"`
	Keterangan  *string  `json:"keterangan"`
	MetodeBayar *string  `json:"metodeBayar"`
}

var kategoriPengeluaran = map[string]bool{
	"sewa": true, "listrik": true, "gaji": true, "transport": true, "lainnya": true,
}

var metodePengeluaran = map[string]bool{
	"TUNAI": true, "QRIS": true, "TRANSFER": true, "DEBIT": true,
}

func validasiPengeluaran(in bodyPengeluaran) (repository.Pengeluaran, string) {
	var out repository.Pengeluaran

	tanggal := strings.TrimSpace(in.Tanggal)
	if tanggal == "" {
		return out, "Tanggal wajib diisi."
	}
	t, err := time.Parse("2006-01-02", tanggal)
	if err != nil {
		return out, "Format tanggal harus YYYY-MM-DD."
	}

	kategori := strings.ToLower(strings.TrimSpace(in.Kategori))
	if !kategoriPengeluaran[kategori] {
		return out, "Kategori tidak valid."
	}

	if in.Nominal == nil || *in.Nominal <= 0 {
		return out, "Nominal harus lebih dari 0."
	}

	keterangan := ""
	if in.Keterangan != nil {
		keterangan = strings.TrimSpace(*in.Keterangan)
		if len(keterangan) > 255 {
			return out, zmaxDefault(255)
		}
	}

	metode := "TUNAI"
	if in.MetodeBayar != nil && strings.TrimSpace(*in.MetodeBayar) != "" {
		metode = strings.ToUpper(strings.TrimSpace(*in.MetodeBayar))
	}
	if !metodePengeluaran[metode] {
		return out, "Metode bayar tidak valid."
	}

	out.Tanggal = tu.DATE(t.UTC().Format("2006-01-02"))
	out.Kategori = kategori
	out.Nominal = fmtFixed2(*in.Nominal)
	out.Keterangan = ptrNilEmpty(keterangan)
	out.MetodeBayar = metode
	return out, ""
}

func (h *Handler) PengeluaranGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	boleh, err := h.cekIzin(g.TokoID, g.Grup, "nav_pengeluaran", "tampil")
	if err != nil {
		h.internalError(c, err)
		return
	}
	if !boleh {
		c.JSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Tidak punya akses biaya operasional."})
		return
	}

	kondisi := "id_toko = ?"
	args := []any{g.TokoID}

	lp := parseListQuery(c, 10, 100)
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kondisi += " AND (kategori LIKE ? OR keterangan LIKE ?)"
		args = append(args, pola, pola)
	}
	if dari := strings.TrimSpace(c.Query("dari")); dari != "" {
		if _, err := time.Parse("2006-01-02", dari); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Tanggal awal tidak valid."})
			return
		}
		kondisi += " AND tanggal >= ?"
		args = append(args, dari)
	}
	if sampai := strings.TrimSpace(c.Query("sampai")); sampai != "" {
		if _, err := time.Parse("2006-01-02", sampai); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Tanggal akhir tidak valid."})
			return
		}
		kondisi += " AND tanggal <= ?"
		args = append(args, sampai)
	}

	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.Pengeluaran{}).Where(kondisi, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}

	var rows []repository.Pengeluaran
	qb := h.DB.Where(kondisi, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	} else {
		qb = qb.Limit(200)
	}
	if err := qb.Order("tanggal DESC, id DESC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	keluarList(c, rows, total, lp.Paged)
}

func (h *Handler) PengeluaranPost(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_pengeluaran", "simpan")
	if !ok {
		return
	}
	var in bodyPengeluaran
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	row, pesan := validasiPengeluaran(in)
	if pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	row.IDToko = g.TokoID
	row.NamaPengguna = &g.Grup
	row.TglWktInput = tu.NowUTC()
	if err := h.DB.Create(&row).Error; err != nil {
		logErr(err)
		c.JSON(http.StatusInternalServerError, gin.H{"ok": false, "pesan": "Gagal menyimpan biaya operasional."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": row})
}

func (h *Handler) PengeluaranPatch(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_pengeluaran", "ubah")
	if !ok {
		return
	}
	var in bodyPengeluaran
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.ID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}
	row, pesan := validasiPengeluaran(in)
	if pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}

	var ada []int64
	if err := h.DB.Model(&repository.Pengeluaran{}).Select("id").
		Where("id = ? AND id_toko = ?", in.ID, g.TokoID).Find(&ada).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(ada) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Biaya operasional tidak ditemukan."})
		return
	}

	updates := map[string]any{
		"tanggal":      string(row.Tanggal),
		"kategori":     row.Kategori,
		"nominal":      row.Nominal,
		"keterangan":   row.Keterangan,
		"metode_bayar": row.MetodeBayar,
	}
	if err := h.DB.Model(&repository.Pengeluaran{}).
		Where("id = ? AND id_toko = ?", in.ID, g.TokoID).Updates(updates).Error; err != nil {
		logErr(err)
		c.JSON(http.StatusInternalServerError, gin.H{"ok": false, "pesan": "Gagal mengubah biaya operasional."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) PengeluaranDelete(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_pengeluaran", "hapus")
	if !ok {
		return
	}
	id, _ := strconv.ParseInt(c.Query("id"), 10, 64)
	if id <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}
	res := h.DB.Where("id = ? AND id_toko = ?", id, g.TokoID).Delete(&repository.Pengeluaran{})
	if res.Error != nil {
		logErr(res.Error)
		c.JSON(http.StatusInternalServerError, gin.H{"ok": false, "pesan": "Gagal menghapus biaya operasional."})
		return
	}
	if res.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Biaya operasional tidak ditemukan."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}
