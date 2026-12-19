package handler

import (
	"net/http"
	"os"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"

	"stronex/backend/internal/auth"
	"stronex/backend/internal/repository"
)

/* GET /api/file/<kategori>/<nama> — dilayani dari upload_data/ (port route.ts).
   Wajib sesi; toko hanya boleh mengakses file miliknya, platform hanya bukti bayar. */

func (h *Handler) FileOptions(c *gin.Context) {
	c.Status(http.StatusNoContent)
}

func (h *Handler) FileGet(c *gin.Context) {
	p, ok := h.session(c)
	if !ok {
		c.String(http.StatusUnauthorized, "Belum login.")
		return
	}
	if !cekLimit(c, limitFile, "user:"+strconv.FormatInt(p.UserID, 10)) {
		return
	}
	segmen := c.Param("path")
	if segmen == "" {
		c.String(http.StatusBadRequest, "Path tidak valid.")
		return
	}
	// wildcard /api/file/*path → "barang/xxx.jpg" (slash depan sudah distrip)
	relatif := strings.TrimPrefix(segmen, "/")
	parts := strings.Split(strings.Trim(relatif, "/"), "/")
	if len(parts) < 2 {
		c.String(http.StatusBadRequest, "Path tidak valid.")
		return
	}
	target := h.pathAman(relatif)
	if target == "" {
		c.String(http.StatusForbidden, "Path tidak diizinkan.")
		return
	}
	boleh, err := h.bolehAksesFile(p, relatif, parts[0])
	if err != nil {
		h.internalError(c, err)
		return
	}
	if !boleh {
		c.String(http.StatusNotFound, "File tidak ditemukan.")
		return
	}
	data, err := os.ReadFile(target)
	if err != nil {
		c.String(http.StatusNotFound, "File tidak ditemukan.")
		return
	}
	ext := extAman(relatif)
	mt := mimeFile(ext)
	cache := "private, max-age=3600"
	if parts[0] == "bukti-bayar" {
		cache = "private, no-store"
	}
	c.Header("Cache-Control", cache)
	c.Header("X-Content-Type-Options", "nosniff")
	c.Header("Content-Security-Policy", "default-src 'none'; sandbox")
	c.Data(http.StatusOK, mt, data)
}

func (h *Handler) bolehAksesFile(p *auth.SessionPayload, relatif, kategori string) (bool, error) {
	switch p.Role {
	case "PLATFORM":
		return kategori == "bukti-bayar", nil
	case "TOKO":
		if p.TokoID == nil {
			return false, nil
		}
		var n int64
		switch kategori {
		case "barang":
			if err := h.DB.Model(&repository.Barang{}).
				Where("id_toko = ? AND foto_barang = ?", *p.TokoID, relatif).
				Count(&n).Error; err != nil {
				return false, err
			}
			return n > 0, nil
		case "bukti-bayar":
			if err := h.DB.Model(&repository.SaasInvoice{}).
				Where("id_toko = ? AND bukti_bayaran = ?", *p.TokoID, relatif).
				Count(&n).Error; err != nil {
				return false, err
			}
			return n > 0, nil
		}
	}
	return false, nil
}
