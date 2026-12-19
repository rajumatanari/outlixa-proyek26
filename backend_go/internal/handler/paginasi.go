package handler

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

// Paginasi + pencarian server-side untuk GET list.
// PARITAS WAJIB dengan website/src/lib/list-server.ts — ubah berdua sekaligus.
//
// Protokol: ?page=1&limit=10&q=teks → {"ok":true,"data":[...],"total":n}
// - Tanpa params → perilaku lama: list penuh TANPA kueri jumlah
//   (kompatibilitas: dropdown modal dll. tetap dapat semua data).
// - total = jumlah baris hasil pencarian (untuk pageCount tabel).
// - q trim, maks 100; limit default 10, maks 100.
type listQuery struct {
	Q     string
	Page  int
	Limit int
	Off   int
	Paged bool
}

func parseListQuery(c *gin.Context, limitDefault, limitMax int) listQuery {
	q := strings.TrimSpace(c.Query("q"))
	if len(q) > 100 {
		q = q[:100]
	}
	adaPage := c.Query("page") != "" || c.Query("limit") != ""
	paged := adaPage || q != ""
	page := 1
	if v, err := strconv.Atoi(c.Query("page")); err == nil && v > 1 {
		page = v
	}
	limit := limitDefault
	if v, err := strconv.Atoi(c.Query("limit")); err == nil && v >= 1 {
		limit = v
	}
	if limit > limitMax {
		limit = limitMax
	}
	return listQuery{Q: q, Page: page, Limit: limit, Off: (page - 1) * limit, Paged: paged}
}

/* LIKE pattern '%q%' dengan escape backslash (MySQL default escape). */
func polaLike(q string) string {
	// pakai strings.NewReplacer agar backslash dulu
	r := strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)
	return "%" + r.Replace(q) + "%"
}

/* Bentuk respons list: dengan total hanya saat paged. */
func keluarList(c *gin.Context, data any, total int64, paged bool) {
	if paged {
		c.JSON(http.StatusOK, gin.H{"ok": true, "data": data, "total": total})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": data})
}
