package handler

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"

	"stronex/backend/internal/repository"
	tu "stronex/backend/internal/timeutil"
)

/*
Endpoint pendamping frontend murni (Next.js tak punya akses DB):

	GET /api/menu/sidebar      — pohon menu sidebar (disaring izin tampil grup)
	GET /api/dashboard/pos     — agregat ringkas toko (widget + tren 12 bulan)
	GET /api/dashboard/platform— agregat dermaga platform (superadmin)
	GET /api/paket             — daftar paket aktif (halaman /pricing, publik)
	GET /api/auth/me           — (auth.go) kini ikut bawa toko/izin/langganan
*/

/* ---------- Sidebar (port getMenuSidebar lib/menu.ts) ---------- */

type MenuNode struct {
	ID    int64      `json:"id"`
	Kode  string     `json:"kode"`
	Label string     `json:"label"`
	Ikon  string     `json:"ikon"`
	URL   *string    `json:"url"`
	Anak  []MenuNode `json:"anak"`
}

func (h *Handler) MenuSidebarGet(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login"})
		return
	}
	izin := map[string]Izin{}
	if err := h.loadIzinGrup(*p.TokoID, p.Grup, izin); err != nil {
		h.internalError(c, err)
		return
	}

	var menus []repository.SaasMenu
	if err := h.DB.Where("aktif = ?", true).Order("urutan ASC, id ASC").Find(&menus).Error; err != nil {
		h.internalError(c, err)
		return
	}

	bypass := p.Grup == grupBypass
	bolehTampil := func(kode string) bool {
		if bypass {
			return true
		}
		iz, ada := izin[kode]
		return ada && iz.Tampil
	}
	konversi := func(m repository.SaasMenu) MenuNode {
		return MenuNode{ID: m.ID, Kode: m.Kode, Label: m.Label, Ikon: m.Ikon, URL: m.URL, Anak: []MenuNode{}}
	}

	tree := []MenuNode{}
	for _, m := range menus {
		if m.ParentID != nil {
			continue // anak diproses lewat induknya
		}
		if m.URL != nil && *m.URL != "" {
			// Menu langsung (punya url) — perlu izin tampil sendiri.
			if bolehTampil(m.Kode) {
				n := konversi(m)
				tree = append(tree, n)
			}
			continue
		}
		var anak []MenuNode
		for _, c2 := range menus {
			if c2.ParentID != nil && *c2.ParentID == m.ID && bolehTampil(c2.Kode) {
				anak = append(anak, konversi(c2))
			}
		}
		if len(anak) > 0 {
			n := konversi(m)
			n.Anak = anak
			tree = append(tree, n)
		}
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": tree})
}

/* ---------- Dashboard POS ---------- */

// AgregatCek: hasil count + sum (sql.Select count AS n, sum AS total).
type AgregatCek struct {
	N     int64  `gorm:"column:n" json:"n"`
	Total string `gorm:"column:total" json:"total"`
}

func (h *Handler) jumlahAgregat(c *gin.Context, tujuan any, selectSQL string, tokoID int64, sejak tu.DT) bool {
	err := h.DB.Model(&repository.Penjualan{}).
		Select(selectSQL).
		Where("id_toko = ? AND tgl_wkt_transaksi >= ?", tokoID, sejak).
		Scan(tujuan).Error
	if err != nil {
		h.internalError(c, err)
		return false
	}
	return true
}

// DashboardPosGet: {jmlBarang, jmlPengguna, jualHariIni, omzetBulan, jual12}.
// Agregasi per bulan tetap di frontend (sama seperti versi Node).
func (h *Handler) DashboardPosGet(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login"})
		return
	}
	tokoId := *p.TokoID

	var jmlBarang, jmlPengguna int64
	if err := h.DB.Model(&repository.Barang{}).Where("id_toko = ?", tokoId).Count(&jmlBarang).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if err := h.DB.Model(&repository.Pengguna{}).Where("id_toko = ?", tokoId).Count(&jmlPengguna).Error; err != nil {
		h.internalError(c, err)
		return
	}

	now := time.Now()
	var hari, bulan AgregatCek
	if !h.jumlahAgregat(c, &hari, "count(*) AS n, COALESCE(SUM(sub_total),0) AS total", tokoId, tu.NewDT(tu.StartOfWibDay(now))) {
		return
	}
	if !h.jumlahAgregat(c, &bulan, "count(*) AS n, COALESCE(SUM(sub_total),0) AS total", tokoId, tu.NewDT(tu.StartOfWibMonth(now))) {
		return
	}

	type Jual12Row struct {
		Tgl   tu.DT  `gorm:"column:tgl_wkt_transaksi" json:"tgl"`
		Total string `gorm:"column:sub_total" json:"total"`
	}
	var jual12 []Jual12Row
	if err := h.DB.Model(&repository.Penjualan{}).
		Select("tgl_wkt_transaksi, sub_total").
		Where("id_toko = ? AND tgl_wkt_transaksi >= ?", tokoId, tu.NewDT(tu.StartOfWibMonthMinus(now, 11))).
		Find(&jual12).Error; err != nil {
		h.internalError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{"ok": true, "data": gin.H{
		"jmlBarang":   jmlBarang,
		"jmlPengguna": jmlPengguna,
		"jualHariIni": gin.H{"n": hari.N, "total": hari.Total},
		"omzetBulan":  gin.H{"total": bulan.Total},
		"jual12":      jual12,
	}})
}

/* ---------- Dashboard Platform (superadmin) ---------- */

type AgregatHarga struct {
	Total string `gorm:"column:total" json:"total"`
}

// DashboardPlatformGet: hitung statik toko, tagihan, MRR + dua grafik.
func (h *Handler) DashboardPlatformGet(c *gin.Context) {
	if _, ok := h.guardPlatform(c); !ok {
		return
	}

	type StatusRow struct {
		Status string `gorm:"column:status"`
		N      int64  `gorm:"column:n"`
	}
	var totalToko int64
	if err := h.DB.Model(&repository.SaasToko{}).Count(&totalToko).Error; err != nil {
		h.internalError(c, err)
		return
	}
	var byStatus []StatusRow
	if err := h.DB.Model(&repository.SaasToko{}).
		Select("status, count(*) AS n").Group("status").Find(&byStatus).Error; err != nil {
		h.internalError(c, err)
		return
	}
	aktif, trial, suspended := int64(0), int64(0), int64(0)
	for _, r := range byStatus {
		switch r.Status {
		case "AKTIF":
			aktif = r.N
		case "TRIAL":
			trial = r.N
		case "SUSPENDED":
			suspended = r.N
		}
	}

	var unpaid AgregatCek
	if err := h.DB.Model(&repository.SaasInvoice{}).
		Select("count(*) AS n, COALESCE(SUM(total),0) AS total").
		Where("status IN ?", []string{"UNPAID", "MENUNGGU_VERIFIKASI", "OVERDUE"}).
		Scan(&unpaid).Error; err != nil {
		h.internalError(c, err)
		return
	}
	var mrrTotal AgregatHarga
	if err := h.DB.Table("saas_langganan").
		Select("COALESCE(SUM(saas_paket.harga_bulanan),0) AS total").
		Joins("INNER JOIN saas_paket ON saas_paket.id = saas_langganan.id_paket").
		Where("saas_langganan.status = ?", "AKTIF").
		Scan(&mrrTotal).Error; err != nil {
		h.internalError(c, err)
		return
	}

	type PaidRow struct {
		Periode string `gorm:"column:periode" json:"periode"`
		Total   string `gorm:"column:total" json:"total"`
	}
	var invoicePaid []PaidRow
	if err := h.DB.Model(&repository.SaasInvoice{}).
		Select("periode, COALESCE(SUM(total),0) AS total").
		Where("status = ?", "PAID").
		Group("periode").
		Find(&invoicePaid).Error; err != nil {
		h.internalError(c, err)
		return
	}

	type TokoBaruRow struct {
		DibuatPada tu.DT `gorm:"column:dibuat_pada" json:"dibuatPada"`
	}
	var tokoBaru []TokoBaruRow
	if err := h.DB.Model(&repository.SaasToko{}).
		Select("dibuat_pada").
		Where("dibuat_pada >= ?", tu.NewDT(tu.StartOfWibMonthMinus(time.Now(), 5))).
		Find(&tokoBaru).Error; err != nil {
		h.internalError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{"ok": true, "data": gin.H{
		"toko": gin.H{
			"total":     totalToko,
			"aktif":     aktif,
			"trial":     trial,
			"suspended": suspended,
		},
		"tagihan":    gin.H{"jumlah": unpaid.N, "total": unpaid.Total},
		"mrr":        gin.H{"total": mrrTotal.Total},
		"pendapatan": invoicePaid,
		"tokoBaru":   tokoBaru,
	}})
}

/* ---------- Paket publik (halaman /pricing, tanpa sesi) ---------- */

func (h *Handler) PaketPublikGet(c *gin.Context) {
	var rows []repository.SaasPaket
	if err := h.DB.Where("is_active = ?", true).Order("urutan ASC, id ASC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": rows})
}
