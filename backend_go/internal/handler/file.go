package handler

import (
	"net/http"
	"os"
	"strings"

	"github.com/gin-gonic/gin"
)

/* GET /api/file/<kategori>/<nama> — dilayani dari upload_data/ (port route.ts). */

var corsHeaders = map[string]string{
	"Access-Control-Allow-Origin":  "*",
	"Access-Control-Allow-Methods": "GET, OPTIONS",
	"Access-Control-Allow-Headers": "Content-Type",
}

func writeCORS(c *gin.Context, add map[string]string) {
	for k, v := range corsHeaders {
		c.Header(k, v)
	}
	for k, v := range add {
		c.Header(k, v)
	}
}

func (h *Handler) FileOptions(c *gin.Context) {
	writeCORS(c, nil)
	c.Status(http.StatusNoContent)
}

func (h *Handler) FileGet(c *gin.Context) {
	segmen := c.Param("path")
	if segmen == "" {
		writeCORS(c, nil)
		c.String(http.StatusBadRequest, "Path tidak valid.")
		return
	}
	// wildcard /api/file/*path → "barang/xxx.jpg" (gede slash sudah di-stripgin)
	relatif := strings.TrimPrefix(segmen, "/")
	parts := strings.Split(strings.Trim(relatif, "/"), "/")
	if len(parts) < 2 {
		writeCORS(c, nil)
		c.String(http.StatusBadRequest, "Path tidak valid.")
		return
	}
	target := h.pathAman(relatif)
	if target == "" {
		writeCORS(c, nil)
		c.String(http.StatusForbidden, "Path tidak diizinkan.")
		return
	}
	data, err := os.ReadFile(target)
	if err != nil {
		writeCORS(c, nil)
		c.String(http.StatusNotFound, "File tidak ditemukan.")
		return
	}
	ext := extAman(relatif)
	mt := mimeFile(ext)
	writeCORS(c, map[string]string{
		"Content-Type":  mt,
		"Cache-Control": "public, max-age=31536000, immutable",
	})
	c.Data(http.StatusOK, mt, data)
}
