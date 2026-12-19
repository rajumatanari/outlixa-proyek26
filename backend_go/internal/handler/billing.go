package handler

import (
	"crypto/sha256"
	"crypto/subtle"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"stronex/backend/internal/repository"
	"stronex/backend/internal/services"
	tu "stronex/backend/internal/timeutil"
)

/* ---------- GET /api/billing — halaman billing toko ---------- */

func (h *Handler) BillingGet(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login."})
		return
	}
	tokoId := *p.TokoID

	boleh, err := h.cekIzin(tokoId, p.Grup, "nav_billing", "tampil")
	if err != nil {
		h.internalError(c, err)
		return
	}
	if !boleh && p.Grup != grupBypass {
		c.JSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Tidak punya akses billing."})
		return
	}

	var invoices []repository.SaasInvoice
	if err := h.DB.Where("id_toko = ?", tokoId).Order("dibuat_pada DESC").Find(&invoices).Error; err != nil {
		h.internalError(c, err)
		return
	}
	var rekAktif []repository.SaasRekening
	if err := h.DB.Where("is_active = ?", true).Find(&rekAktif).Error; err != nil {
		h.internalError(c, err)
		return
	}
	langganan, err := h.checkLangganan(tokoId)
	if err != nil {
		h.internalError(c, err)
		return
	}
	var identitasRows []repository.Identitas
	if err := h.DB.Where("id_toko = ?", tokoId).Find(&identitasRows).Error; err != nil {
		h.internalError(c, err)
		return
	}

	var tokoRows []repository.SaasToko
	if err := h.DB.Where("id = ?", tokoId).Find(&tokoRows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	var toko any
	if len(tokoRows) > 0 {
		toko = tokoRows[0]
	}

	// paket terakhir
	type paketRow struct {
		ID           int64  `gorm:"column:id"`
		KodePaket    string `gorm:"column:kode_paket"`
		NamaPaket    string `gorm:"column:nama_paket"`
		HargaBulanan string `gorm:"column:harga_bulanan"`
		MaxUser      int    `gorm:"column:max_user"`
		MaxBarang    int    `gorm:"column:max_barang"`
		Fitur        []byte `gorm:"column:fitur"`
		IsActive     bool   `gorm:"column:is_active"`
		Urutan       int    `gorm:"column:urutan"`
	}
	var paketTerakhirRow []paketRow
	if err := h.DB.Table("saas_langganan").
		Select("saas_paket.*").
		Joins("INNER JOIN saas_paket ON saas_paket.id = saas_langganan.id_paket").
		Where("saas_langganan.id_toko = ?", tokoId).
		Order("saas_langganan.tgl_berakhir DESC").Limit(1).Find(&paketTerakhirRow).Error; err != nil {
		h.internalError(c, err)
		return
	}
	var paketTerakhir any
	if len(paketTerakhirRow) > 0 {
		paketTerakhir = gin.H{
			"id": paketTerakhirRow[0].ID, "kodePaket": paketTerakhirRow[0].KodePaket,
			"namaPaket": paketTerakhirRow[0].NamaPaket, "hargaBulanan": paketTerakhirRow[0].HargaBulanan,
			"maxUser": paketTerakhirRow[0].MaxUser, "maxBarang": paketTerakhirRow[0].MaxBarang,
			"fitur": rawJSON(paketTerakhirRow[0].Fitur), "isActive": paketTerakhirRow[0].IsActive,
			"urutan": paketTerakhirRow[0].Urutan,
		}
	}

	invOut := make([]gin.H, 0, len(invoices))
	for _, i := range invoices {
		invOut = append(invOut, gin.H{
			"id": i.ID, "nomorInvoice": i.NomorInvoice, "idToko": i.IDToko,
			"idLangganan": i.IDLangganan, "periode": i.Periode, "jumlah": i.Jumlah,
			"total": i.Total, "status": i.Status, "jatuhTempo": i.JatuhTempo,
			"metodePembayaran": i.MetodeBayar, "buktiBayaran": i.BuktiBayaran,
			"diverifikasiOleh": i.DiverifikasiOleh, "verifiedAt": i.VerifiedAt,
			"catatan": i.Catatan, "dibuatPada": i.DibuatPada,
			"buktiUrl": fotoUrl(i.BuktiBayaran),
		})
	}

	var idData any
	if len(identitasRows) > 0 {
		idData = identitasRows[0]
	}

	c.JSON(http.StatusOK, gin.H{
		"ok": true,
		"data": gin.H{
			"langganan":     langganan,
			"invoices":      invOut,
			"rekening":      rekAktif,
			"identitas":     idData,
			"toko":          toko,
			"paketTerakhir": paketTerakhir,
		},
	})
}

/* ---------- POST /api/billing — upload bukti bayar ---------- */

func (h *Handler) BillingPost(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login."})
		return
	}
	tokoId := *p.TokoID

	if !cekLimit(c, limitUpload, "user:"+strconv.FormatInt(p.UserID, 10)) {
		return
	}

	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, h.Cfg.MaxUploadSize+(1<<20))
	fd, err := c.MultipartForm()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Gagal mengunggah bukti pembayaran."})
		return
	}

	idInvoice, _ := strconv.ParseInt(h.formStr(fd, "idInvoice"), 10, 64)
	metode := "TRANSFER"
	if v := strings.TrimSpace(h.formStr(fd, "metodePembayaran")); v != "" {
		metode = v
	}
	if metode != "TRANSFER" && metode != "QRIS" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if idInvoice <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "idInvoice wajib diisi."})
		return
	}
	foto := h.formFile(fd, "bukti")
	if foto == nil || foto.Size == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Bukti transfer wajib dilampirkan."})
		return
	}

	// Invoice milik toko & masih bisa dibayar
	var invs []repository.SaasInvoice
	if err := h.DB.Where("id = ? AND id_toko = ?", idInvoice, tokoId).Find(&invs).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(invs) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Invoice tidak ditemukan."})
		return
	}
	inv := invs[0]
	if inv.Status == "PAID" || inv.Status == "DIBATALKAN" {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Invoice berstatus " + inv.Status + ", tidak bisa dibayar."})
		return
	}

	pathRelatif, err := h.simpanFileUpload("bukti-bayar", foto, sanitizeDash(inv.NomorInvoice))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"ok": false, "pesan": "Gagal mengunggah bukti pembayaran."})
		return
	}
	if pathRelatif == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Bukti harus jpg/png/webp/pdf maksimal 3 MB."})
		return
	}

	hasilUpdate := h.DB.Model(&repository.SaasInvoice{}).
		Where("id = ? AND id_toko = ? AND status IN ?", idInvoice, tokoId, []string{"UNPAID", "OVERDUE", "MENUNGGU_VERIFIKASI"}).
		Updates(map[string]any{
			"bukti_bayaran":     pathRelatif,
			"metode_pembayaran": metode,
			"status":            "MENUNGGU_VERIFIKASI",
			"catatan":           nil,
		})
	if hasilUpdate.Error != nil {
		h.hapusFileUpload(pathRelatif)
		h.internalError(c, hasilUpdate.Error)
		return
	}
	if hasilUpdate.RowsAffected == 0 {
		h.hapusFileUpload(pathRelatif)
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Invoice sudah diproses atau tidak bisa dibayar."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- Cron kedaluwarsa (GET & POST) ---------- */

func (h *Handler) cronKedaluwarsa(c *gin.Context) {
	secret := h.Cfg.CRONSecret
	header := c.GetHeader("x-cron-secret")
	p, _ := h.session(c)

	if secret != "" && secretSama(header, secret) {
		hasil := h.jalankanCron()
		c.JSON(http.StatusOK, gin.H{"ok": true, "data": hasil})
		return
	}

	// Fallback: superadmin platform memicu manual
	if p == nil || p.Role != "PLATFORM" {
		c.JSON(http.StatusForbidden, gin.H{
			"ok":    false,
			"pesan": "Butuh header x-cron-secret atau login platform.",
		})
		return
	}
	hasil := h.jalankanCron()
	actor := p.Email
	if actor == "" {
		actor = "platform"
	}
	_ = services.LogAktivitas(h.DB, actor, "CRON_MANUAL", hasil, nil)
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": hasil})
}

func (h *Handler) CronKedaluwarsaPost(c *gin.Context) {
	h.cronKedaluwarsa(c)
}

func (h *Handler) CronKedaluwarsaGet(c *gin.Context) {
	h.cronKedaluwarsa(c)
}

// jalankanCron: 1&2 kedaluwarsa langganan + 3 auto invoice periode berjalan.
func (h *Handler) jalankanCron() gin.H {
	now := time.Now()
	hariIni := tu.WibDateString(now)
	batasExpired := tu.WibDateString(now.Add(-7 * 24 * time.Hour))
	periode := tu.WibYYYYMM(now)

	expiredIDs := []string{}
	var yangLewat []repository.SaasLangganan
	// 1 — AKTIF → JATUH_TEMPO
	if err := h.DB.Exec("UPDATE saas_langganan SET status = 'JATUH_TEMPO' WHERE status = 'AKTIF' AND tgl_berakhir < ?", hariIni).Error; err != nil {
		logErr(err)
	}
	// 2 — JATUH_TEMPO lewat >7 hari → EXPIRED
	if err := h.DB.Where("status = ? AND tgl_berakhir < ?", "JATUH_TEMPO", batasExpired).Find(&yangLewat).Error; err != nil {
		logErr(err)
	} else {
		for _, l := range yangLewat {
			if err := h.DB.Model(&repository.SaasLangganan{}).Where("id = ? AND id_toko = ?", l.ID, l.IDToko).
				Update("status", "EXPIRED").Error; err == nil {
				expiredIDs = append(expiredIDs, itoa64(l.IDToko))
			} else {
				logErr(err)
			}
		}
	}

	// 3 — auto invoice toko AKTIF
	var tokoAktif []struct {
		ID int64 `gorm:"column:id"`
	}
	if err := h.DB.Table("saas_toko").Select("id").Where("status = ?", "AKTIF").Find(&tokoAktif).Error; err != nil {
		logErr(err)
	}
	invoiceDibuat := []gin.H{}
	for _, t := range tokoAktif {
		r, err := services.BuatInvoice(h.DB, t.ID, periode)
		if err != nil {
			invoiceDibuat = append(invoiceDibuat, gin.H{"tokoId": t.ID, "error": err.Error()})
			continue
		}
		if !r.SudahAda {
			invoiceDibuat = append(invoiceDibuat, gin.H{"tokoId": t.ID, "nomor": r.NomorInvoice})
		}
	}

	return gin.H{
		"jatuhTempo":    []string{},
		"expired":       expiredIDs,
		"invoiceDibuat": invoiceDibuat,
	}
}

/* ---------- bantu ---------- */

func secretSama(a, b string) bool {
	if a == "" || b == "" {
		return false
	}
	ah := sha256.Sum256([]byte(a))
	bh := sha256.Sum256([]byte(b))
	return subtle.ConstantTimeCompare(ah[:], bh[:]) == 1
}

func sanitizeDash(v string) string {
	var b strings.Builder
	for _, r := range v {
		if (r >= 'a' && r <= 'z') || (r >= 'A' && r <= 'Z') || (r >= '0' && r <= '9') || r == '-' {
			b.WriteRune(r)
		}
	}
	return b.String()
}

func rawJSON(b []byte) any {
	if len(b) == 0 {
		return nil
	}
	var v any
	_ = json.Unmarshal(b, &v)
	return v
}

var _ = tu.NowUTC
