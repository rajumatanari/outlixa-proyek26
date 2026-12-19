package handler

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"stronex/backend/internal/auth"
	"stronex/backend/internal/repository"
	"stronex/backend/internal/services"
	tu "stronex/backend/internal/timeutil"
)

/* ---------- /api/platform/admin ---------- */

type inAdminPlatform struct {
	ID          int64  `json:"id"`
	Nama        string `json:"nama"`
	Email       string `json:"email"`
	KataSandi   string `json:"kataSandi"`
	StatusAktif *bool  `json:"statusAktif"`
}

func validasiSandiAdmin(s string) string {
	if len(s) < 8 {
		return "Password minimal 8 karakter"
	}
	if len(s) > 72 {
		return "Password maksimal 72 karakter"
	}
	return ""
}

func alasanTolakNonaktifAdmin(actorID, targetID int64, targetAktif bool, sisaAktif int64) string {
	if actorID == targetID {
		return "Akun yang sedang login tidak bisa menonaktifkan dirinya sendiri."
	}
	if targetAktif && sisaAktif == 0 {
		return "Minimal harus ada satu admin platform aktif."
	}
	return ""
}

func alasanTolakHapusAdmin(actorID, targetID int64, targetAktif bool, sisaAktif int64) string {
	if actorID == targetID {
		return "Akun yang sedang login tidak bisa menghapus dirinya sendiri. Minta admin pengelola lain untuk menghapusnya."
	}
	if targetAktif && sisaAktif == 0 {
		return "Minimal harus ada satu admin platform aktif."
	}
	return ""
}

func (h *Handler) AdminPlatformGet(c *gin.Context) {
	if _, ok := h.guardPlatform(c); !ok {
		return
	}
	lp := parseListQuery(c, 10, 100)
	kond := "1=1"
	args := []any{}
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kond = "(nama LIKE ? OR email LIKE ?)"
		args = append(args, pola, pola)
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.AdminPlatform{}).Where(kond, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []repository.AdminPlatform
	dbq := h.DB.Where(kond, args...).Order("id ASC")
	if lp.Paged {
		dbq = dbq.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := dbq.Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	out := make([]gin.H, 0, len(rows))
	for _, a := range rows {
		out = append(out, gin.H{
			"id": a.ID, "nama": a.Nama, "email": a.Email,
			"statusAktif": a.StatusAktif, "dibuatPada": a.DibuatPada,
			"terakhirLogin": a.TerakhirLogin, "ipLogin": a.IPLogin, "negaraLogin": a.NegaraLogin,
			"ispLogin": a.ISPLogin, "deviceLogin": a.DeviceLogin,
		})
	}
	keluarList(c, out, total, lp.Paged)
}

func (h *Handler) AdminPlatformPost(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	var in inAdminPlatform
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	nama := strings.TrimSpace(in.Nama)
	if len(nama) < 3 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Nama minimal 3 karakter"})
		return
	}
	if len(nama) > 100 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Nama maksimal 100 karakter"})
		return
	}
	email := strings.ToLower(strings.TrimSpace(in.Email))
	if !auth.ValidEmail(email) {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format email tidak valid"})
		return
	}
	if len(email) > 120 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Email maksimal 120 karakter"})
		return
	}
	if pesan := validasiSandiAdmin(in.KataSandi); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	var jumlah int64
	if err := h.DB.Model(&repository.AdminPlatform{}).
		Where("LOWER(email) = ?", email).Count(&jumlah).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if jumlah > 0 {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Email sudah dipakai akun pengelola lain."})
		return
	}
	hash, err := auth.HashPassword(in.KataSandi)
	if err != nil {
		h.internalError(c, err)
		return
	}
	row := repository.AdminPlatform{
		Nama: nama, Email: email, KataSandi: hash, StatusAktif: true,
		DibuatPada: tu.NowUTC(),
	}
	if err := h.DB.Create(&row).Error; err != nil {
		h.internalError(c, err)
		return
	}
	_ = services.LogAktivitas(h.DB, p.Email, "ADMIN_PLATFORM_TAMBAH", map[string]any{
		"id": row.ID, "nama": row.Nama, "email": row.Email,
	}, nil)
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": gin.H{"id": row.ID}})
}

func (h *Handler) AdminPlatformPatch(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	var in inAdminPlatform
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.ID <= 0 || in.StatusAktif == nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	var target repository.AdminPlatform
	if err := h.DB.Where("id = ?", in.ID).First(&target).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Akun pengelola tidak ditemukan."})
			return
		}
		h.internalError(c, err)
		return
	}
	nama := strings.TrimSpace(in.Nama)
	if len(nama) < 3 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Nama minimal 3 karakter"})
		return
	}
	if len(nama) > 100 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Nama maksimal 100 karakter"})
		return
	}
	email := strings.ToLower(strings.TrimSpace(in.Email))
	if !auth.ValidEmail(email) {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format email tidak valid"})
		return
	}
	if len(email) > 120 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Email maksimal 120 karakter"})
		return
	}
	var dup int64
	if err := h.DB.Model(&repository.AdminPlatform{}).
		Where("LOWER(email) = ? AND id <> ?", email, target.ID).Count(&dup).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if dup > 0 {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Email sudah dipakai akun pengelola lain."})
		return
	}
	if !*in.StatusAktif {
		var sisa int64
		if target.StatusAktif {
			if err := h.DB.Model(&repository.AdminPlatform{}).
				Where("status_aktif = ? AND id <> ?", true, target.ID).Count(&sisa).Error; err != nil {
				h.internalError(c, err)
				return
			}
		}
		if alasan := alasanTolakNonaktifAdmin(p.UserID, target.ID, target.StatusAktif, sisa); alasan != "" {
			c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": alasan})
			return
		}
	}
	updates := map[string]any{
		"nama": nama, "email": email, "status_aktif": *in.StatusAktif,
	}
	sandiBaru := in.KataSandi != ""
	if sandiBaru {
		if pesan := validasiSandiAdmin(in.KataSandi); pesan != "" {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
			return
		}
		hash, err := auth.HashPassword(in.KataSandi)
		if err != nil {
			h.internalError(c, err)
			return
		}
		updates["kata_sandi"] = hash
	}
	if err := h.DB.Model(&repository.AdminPlatform{}).Where("id = ?", target.ID).Updates(updates).Error; err != nil {
		h.internalError(c, err)
		return
	}
	statusLog := "Nonaktif"
	if *in.StatusAktif {
		statusLog = "Aktif"
	}
	_ = services.LogAktivitas(h.DB, p.Email, "ADMIN_PLATFORM_UBAH", map[string]any{
		"id": target.ID, "nama": nama, "email": email,
		"status": statusLog, "sandiBaru": sandiBaru,
	}, nil)
	c.JSON(http.StatusOK, gin.H{"ok": true, "relogin": target.ID == p.UserID && sandiBaru})
}

func (h *Handler) AdminPlatformDelete(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	id, _ := strconv.ParseInt(strings.TrimSpace(c.Query("id")), 10, 64)
	if id <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}
	var target repository.AdminPlatform
	if err := h.DB.Where("id = ?", id).First(&target).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Akun pengelola tidak ditemukan."})
			return
		}
		h.internalError(c, err)
		return
	}
	var sisa int64
	if target.StatusAktif {
		if err := h.DB.Model(&repository.AdminPlatform{}).
			Where("status_aktif = ? AND id <> ?", true, target.ID).Count(&sisa).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	if alasan := alasanTolakHapusAdmin(p.UserID, target.ID, target.StatusAktif, sisa); alasan != "" {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": alasan})
		return
	}
	if err := h.DB.Delete(&repository.AdminPlatform{}, target.ID).Error; err != nil {
		h.internalError(c, err)
		return
	}
	_ = services.LogAktivitas(h.DB, p.Email, "ADMIN_PLATFORM_HAPUS", map[string]any{
		"id": target.ID, "nama": target.Nama, "email": target.Email,
	}, nil)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}
