package handler

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"

	"gorm.io/gorm"
	"stronex/backend/internal/auth"
	"stronex/backend/internal/repository"
	"stronex/backend/internal/services"
	tu "stronex/backend/internal/timeutil"
)

type errAksiInvoice struct {
	code  int
	pesan string
}

func (e errAksiInvoice) Error() string { return e.pesan }

/* ---------- /api/platform/paket ---------- */

func (h *Handler) PaketGet(c *gin.Context) {
	if _, ok := h.guardPlatform(c); !ok {
		return
	}
	lp := parseListQuery(c, 10, 100)
	kond := "1=1"
	args := []any{}
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kond = "(nama_paket LIKE ? OR kode_paket LIKE ?)"
		args = append(args, pola, pola)
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.SaasPaket{}).Where(kond, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []repository.SaasPaket
	qb := h.DB.Where(kond, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := qb.Order("urutan ASC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	keluarList(c, rows, total, lp.Paged)
}

type inPaket struct {
	ID           int64    `json:"id"`
	NamaPaket    string   `json:"namaPaket"`
	HargaBulanan *float64 `json:"hargaBulanan"`
	MaxUser      *int     `json:"maxUser"`
	MaxBarang    *int     `json:"maxBarang"`
	Fitur        []string `json:"fitur"`
	IsActive     *bool    `json:"isActive"`
}

func (h *Handler) PaketPatch(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	var in inPaket
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	nama := strings.TrimSpace(in.NamaPaket)
	switch {
	case nama == "":
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	case len(nama) > 100:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	case in.HargaBulanan == nil || *in.HargaBulanan < 0:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	case in.MaxUser == nil || *in.MaxUser < 1:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	case in.MaxBarang == nil || *in.MaxBarang < 1:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	case in.IsActive == nil:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if len(in.Fitur) > 15 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	for _, f := range in.Fitur {
		if len(strings.TrimSpace(f)) == 0 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
	}

	var ada []int64
	if err := h.DB.Model(&repository.SaasPaket{}).Select("id").Where("id = ?", in.ID).Find(&ada).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(ada) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Paket tidak ditemukan."})
		return
	}

	fiturRaw := "["
	for i, f := range in.Fitur {
		if i > 0 {
			fiturRaw += ","
		}
		fiturRaw += jsonQuote(strings.TrimSpace(f))
	}
	fiturRaw += "]"

	updates := map[string]any{
		"nama_paket":    nama,
		"harga_bulanan": fmtFixed2(*in.HargaBulanan),
		"max_user":      *in.MaxUser,
		"max_barang":    *in.MaxBarang,
		"fitur":         json.RawMessage(fiturRaw),
		"is_active":     *in.IsActive,
	}
	if err := h.DB.Model(&repository.SaasPaket{}).Where("id = ?", in.ID).Updates(updates).Error; err != nil {
		h.internalError(c, err)
		return
	}
	actor := p.Email
	if actor == "" {
		actor = "platform"
	}
	_ = services.LogAktivitas(h.DB, actor, "PAKET_UBAH", map[string]any{"id": in.ID, "nama": nama}, nil)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- /api/platform/toko ---------- */

func (h *Handler) TokoGet(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	_ = p
	lp := parseListQuery(c, 10, 100)
	kond := "1=1"
	args := []any{}
	qb := h.DB
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kond = "(nama_toko LIKE ? OR slug LIKE ? OR email_owner LIKE ?)"
		args = append(args, pola, pola, pola)
		qb = qb.Where(kond, args...)
	}
	var total int64
	if lp.Paged {
		if err := qb.Model(&repository.SaasToko{}).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var tokos []repository.SaasToko
	dbq := h.DB.Order("id DESC")
	if lp.Q != "" {
		dbq = dbq.Where(kond, args...)
	}
	if lp.Paged {
		dbq = dbq.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := dbq.Find(&tokos).Error; err != nil {
		h.internalError(c, err)
		return
	}
	out := make([]gin.H, 0, len(tokos))
	for _, t := range tokos {
		n, err := services.HitungUserToko(h.DB, t.ID)
		if err != nil {
			h.internalError(c, err)
			return
		}
		out = append(out, gin.H{
			"id": t.ID, "slug": t.Slug, "namaToko": t.NamaToko,
			"emailOwner": t.EmailOwner, "telepon": t.Telepon, "alamat": t.Alamat,
			"status": t.Status, "trialSampai": t.TrialSampai, "dibuatPada": t.DibuatPada,
			"jumlahUser": n,
		})
	}
	keluarList(c, out, total, lp.Paged)
}

type inTokoPatch struct {
	ID         int64   `json:"id"`
	Status     *string `json:"status"`
	NamaToko   *string `json:"namaToko"`
	EmailOwner *string `json:"emailOwner"`
	Telepon    *string `json:"telepon"`
	Alamat     *string `json:"alamat"`
}

func (h *Handler) TokoPatch(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	var in inTokoPatch
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.ID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	var target []repository.SaasToko
	if err := h.DB.Where("id = ?", in.ID).Find(&target).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(target) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Toko tidak ditemukan."})
		return
	}

	updates := map[string]any{}
	if in.Status != nil {
		st := strings.TrimSpace(*in.Status)
		if st != "" && st != "TRIAL" && st != "AKTIF" && st != "SUSPENDED" {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		if st != "" {
			updates["status"] = st
		}
	}
	profilDiubah := false
	if in.NamaToko != nil {
		nt := strings.TrimSpace(*in.NamaToko)
		if pesan := valShort(nt, "Nama toko minimal 3 karakter", 3, 150); pesan != "" {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
			return
		}
		updates["nama_toko"] = nt
		profilDiubah = true
	}
	if in.EmailOwner != nil {
		eo := strings.TrimSpace(*in.EmailOwner)
		if !auth.ValidEmail(eo) {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format email tidak valid"})
			return
		}
		updates["email_owner"] = eo
		profilDiubah = true
	}
	if in.Telepon != nil {
		tp := strings.TrimSpace(*in.Telepon)
		if len(tp) > 20 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(20)})
			return
		}
		if tp != "" && !regexTelpIdentitas(tp) {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Nomor telepon tidak valid"})
			return
		}
		updates["telepon"] = ptrNilEmpty(tp)
		profilDiubah = true
	}
	if in.Alamat != nil {
		al := strings.TrimSpace(*in.Alamat)
		if len(al) > 500 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(500)})
			return
		}
		updates["alamat"] = ptrNilEmpty(al)
		profilDiubah = true
	}
	if len(updates) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Tidak ada perubahan yang dikirim"})
		return
	}

	if err := h.DB.Model(&repository.SaasToko{}).Where("id = ?", in.ID).Updates(updates).Error; err != nil {
		h.internalError(c, err)
		return
	}

	actor := p.Email
	if st, ada := updates["status"]; ada {
		_ = services.LogAktivitas(h.DB, actor, "TOKO_"+st.(string), map[string]any{
			"tokoId": in.ID, "slug": target[0].Slug, "dari": target[0].Status,
		}, &in.ID)
	}
	if profilDiubah {
		kolom := []string{}
		for _, f := range []string{"nama_toko", "email_owner", "telepon", "alamat"} {
			if _, ada := updates[f]; ada {
				kolom = append(kolom, f)
			}
		}
		_ = services.LogAktivitas(h.DB, actor, "TOKO_PROFIL_UBAH", map[string]any{
			"tokoId": in.ID, "slug": target[0].Slug, "kolom": kolom,
		}, &in.ID)
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- /api/platform/toko/detail (pantau satu toko) ---------- */

func (h *Handler) TokoDetailGet(c *gin.Context) {
	if _, ok := h.guardPlatform(c); !ok {
		return
	}
	id, err := strconv.ParseInt(c.Query("id"), 10, 64)
	if err != nil || id <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	var tokos []repository.SaasToko
	if err := h.DB.Where("id = ?", id).Find(&tokos).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(tokos) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Toko tidak ditemukan."})
		return
	}
	t := tokos[0]

	jumlahUser, err := services.HitungUserToko(h.DB, t.ID)
	if err != nil {
		h.internalError(c, err)
		return
	}

	type lgnRow struct {
		ID          int64   `gorm:"column:id"`
		NamaPaket   *string `gorm:"column:namaPaket"`
		Harga       *string `gorm:"column:harga"`
		Status      string  `gorm:"column:status"`
		TglMulai    tu.DATE `gorm:"column:tglMulai"`
		TglBerakhir tu.DATE `gorm:"column:tglBerakhir"`
	}
	var lgns []lgnRow
	if err := h.DB.Table("saas_langganan l").
		Select("l.id, p.nama_paket AS namaPaket, p.harga_bulanan AS harga, l.status, l.tgl_mulai AS tglMulai, l.tgl_berakhir AS tglBerakhir").
		Joins("LEFT JOIN saas_paket p ON p.id = l.id_paket").
		Where("l.id_toko = ?", id).
		Order("l.id DESC").Limit(1).Scan(&lgns).Error; err != nil {
		h.internalError(c, err)
		return
	}
	var langganan any
	if len(lgns) == 1 {
		l := lgns[0]
		langganan = gin.H{
			"id": l.ID, "namaPaket": l.NamaPaket, "hargaBulanan": l.Harga,
			"status": l.Status, "tglMulai": l.TglMulai, "tglBerakhir": l.TglBerakhir,
		}
	}

	var nBarang int64
	if err := h.DB.Table("stronex_barang").Where("id_toko = ?", id).Count(&nBarang).Error; err != nil {
		h.internalError(c, err)
		return
	}
	var nInvPending int64
	if err := h.DB.Model(&repository.SaasInvoice{}).
		Where("id_toko = ? AND status = ?", id, "MENUNGGU_VERIFIKASI").Count(&nInvPending).Error; err != nil {
		h.internalError(c, err)
		return
	}
	var nLog int64
	if err := h.DB.Model(&repository.SaasLogAktivitas{}).Where("id_toko = ?", id).Count(&nLog).Error; err != nil {
		h.internalError(c, err)
		return
	}

	// Daftar pengguna toko ini (untuk kartu "Pengguna" di halaman detail).
	type usrRow struct {
		ID            int64   `gorm:"column:id"`
		NamaPengguna  string  `gorm:"column:namaPengguna"`
		Email         string  `gorm:"column:email"`
		NamaLengkap   *string `gorm:"column:namaLengkap"`
		Grup          string  `gorm:"column:grup"`
		StatusUser    string  `gorm:"column:statusUser"`
		TerakhirLogin tu.DT   `gorm:"column:terakhirLogin"`
		IPLogin       *string `gorm:"column:ipLogin"`
		NegaraLogin   *string `gorm:"column:negaraLogin"`
		ISPLogin      *string `gorm:"column:ispLogin"`
		DeviceLogin   *string `gorm:"column:deviceLogin"`
	}
	var usrs []usrRow
	if err := h.DB.Table("stronex_pengguna").
		Select("id, nama_pengguna AS namaPengguna, email, nama_lengkap AS namaLengkap, grup, status_user AS statusUser, terakhir_login AS terakhirLogin, ip_login AS ipLogin, negara_login AS negaraLogin, isp_login AS ispLogin, device_login AS deviceLogin").
		Where("id_toko = ?", id).Order("id ASC").Find(&usrs).Error; err != nil {
		h.internalError(c, err)
		return
	}
	pengguna := make([]gin.H, 0, len(usrs))
	for _, u := range usrs {
		induk := t.EmailOwner != "" && u.Email == t.EmailOwner
		if !induk && u.NamaPengguna == "owner" && u.Grup == grupBypass {
			induk = true
		}
		pengguna = append(pengguna, gin.H{
			"id": u.ID, "namaPengguna": u.NamaPengguna, "email": u.Email,
			"namaLengkap": u.NamaLengkap, "grup": u.Grup, "statusUser": u.StatusUser,
			"terakhirLogin": u.TerakhirLogin, "ipLogin": u.IPLogin, "negaraLogin": u.NegaraLogin,
			"ispLogin": u.ISPLogin, "deviceLogin": u.DeviceLogin, "induk": induk,
		})
	}

	// Daftar grup milik toko ini (untuk pilihan form tambah/ubah pengguna).
	var grups []repository.GrupPengguna
	if err := h.DB.Where("id_toko = ?", id).Order("id ASC").Find(&grups).Error; err != nil {
		h.internalError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{"ok": true, "data": gin.H{
		"toko": gin.H{
			"id": t.ID, "slug": t.Slug, "namaToko": t.NamaToko, "emailOwner": t.EmailOwner,
			"telepon": t.Telepon, "alamat": t.Alamat, "status": t.Status,
			"trialSampai": t.TrialSampai, "dibuatPada": t.DibuatPada,
		},
		"jumlahUser": jumlahUser,
		"langganan":  langganan,
		"statistik": gin.H{
			"barang": nBarang, "invoiceMenunggu": nInvPending, "logToko": nLog,
		},
		"pengguna": pengguna,
		"grups":    grups,
	}})
}

/* ---------- /api/platform/toko/pengguna (kelola pengguna suatu toko) ---------- */

type inPlatPengguna struct {
	ID            int64  `json:"id"`
	IDToko        int64  `json:"idToko"`
	NamaPengguna  string `json:"namaPengguna"`
	Email         string `json:"email"`
	KataSandi     string `json:"kataSandi"`
	UlangiPass    string `json:"ulangiKataSandi"`
	NamaLengkap   string `json:"namaLengkap"`
	Grup          string `json:"grup"`
	StatusUser    string `json:"statusUser"`
	KataSandiBaru string `json:"kataSandiBaru"`
}

// Pastikan toko target ada; kembalikan barisnya.
func (h *Handler) plTokoAda(c *gin.Context, idToko int64) (repository.SaasToko, bool) {
	if idToko <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return repository.SaasToko{}, false
	}
	var tk []repository.SaasToko
	if err := h.DB.Where("id = ?", idToko).Find(&tk).Error; err != nil {
		h.internalError(c, err)
		return repository.SaasToko{}, false
	}
	if len(tk) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Toko tidak ditemukan."})
		return repository.SaasToko{}, false
	}
	return tk[0], true
}

func (h *Handler) TokoPenggunaPost(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	var in inPlatPengguna
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if _, ok := h.plTokoAda(c, in.IDToko); !ok {
		return
	}
	if pesan := valShort(in.NamaPengguna, "Username minimal 3 karakter", 3, 50); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	email := strings.TrimSpace(in.Email)
	if email == "" || !validEmailBasic(email) {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format email tidak valid"})
		return
	}
	if pesan := valShort(in.KataSandi, "Password minimal 8 karakter", 8, 1<<30); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	if len(in.KataSandi) > 72 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Password maksimal 72 karakter"})
		return
	}
	if in.UlangiPass == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Ulangi password wajib diisi"})
		return
	}
	if in.UlangiPass != in.KataSandi {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Ulangi password tidak sama"})
		return
	}
	if pesan := valShort(in.NamaLengkap, "Nama lengkap minimal 3 karakter", 3, 50); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	grup := strings.TrimSpace(in.Grup)
	if grup == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Grup wajib dipilih"})
		return
	}

	// Email harus unik GLOBAL (semua toko).
	var emailAda []int64
	if err := h.DB.Model(&repository.Pengguna{}).Select("id").
		Where("email = ?", email).Find(&emailAda).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(emailAda) > 0 {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Email sudah terdaftar di sistem."})
		return
	}
	// Grup harus milik toko target.
	var grupAda []repository.GrupPengguna
	if err := h.DB.Where("id_toko = ? AND nama_grup = ?", in.IDToko, grup).
		Find(&grupAda).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(grupAda) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Grup tidak ditemukan."})
		return
	}

	hash, err := auth.HashPassword(in.KataSandi)
	if err != nil {
		h.internalError(c, err)
		return
	}
	nl := strings.TrimSpace(in.NamaLengkap)
	row := repository.Pengguna{
		IDToko: in.IDToko, NamaPengguna: strings.TrimSpace(in.NamaPengguna),
		Email: email, KataSandi: hash, NamaLengkap: &nl, Grup: grup,
		TglWktSimpan: tu.NowUTC(), StatusUser: "Aktif",
	}
	if err := h.DB.Create(&row).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Gagal menyimpan pengguna (username mungkin sudah dipakai)."})
		return
	}
	_ = services.LogAktivitas(h.DB, p.Email, "TOKO_PENGGUNA_TAMBAH", map[string]any{
		"namaPengguna": row.NamaPengguna, "email": email, "grup": grup,
	}, &in.IDToko)
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": gin.H{"id": row.ID}})
}

func (h *Handler) TokoPenggunaPatch(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	var in inPlatPengguna
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if _, ok := h.plTokoAda(c, in.IDToko); !ok {
		return
	}
	if in.ID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}

	var target []struct {
		ID           int64  `gorm:"column:id"`
		NamaPengguna string `gorm:"column:namaPengguna"`
		Email        string `gorm:"column:email"`
		Grup         string `gorm:"column:grup"`
	}
	if err := h.DB.Model(&repository.Pengguna{}).
		Select("id, nama_pengguna AS namaPengguna, email, grup").
		Where("id = ? AND id_toko = ?", in.ID, in.IDToko).Find(&target).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(target) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Pengguna tidak ditemukan."})
		return
	}
	tgt := target[0]

	updates := map[string]any{}
	grup := strings.TrimSpace(in.Grup)
	if grup != "" {
		var grupAda []repository.GrupPengguna
		if err := h.DB.Where("id_toko = ? AND nama_grup = ?", in.IDToko, grup).
			Find(&grupAda).Error; err != nil {
			h.internalError(c, err)
			return
		}
		if len(grupAda) == 0 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Grup tidak ditemukan."})
			return
		}
		updates["grup"] = grup
	}
	if strings.TrimSpace(in.NamaLengkap) != "" {
		if pesan := valShort(in.NamaLengkap, "Nama lengkap minimal 3 karakter", 3, 50); pesan != "" {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
			return
		}
		updates["nama_lengkap"] = strings.TrimSpace(in.NamaLengkap)
	}
	status := strings.TrimSpace(in.StatusUser)
	if status != "" {
		if status != "Aktif" && status != "Nonaktif" {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		updates["status_user"] = status
	}
	// Akun owner (induk) tidak boleh dinonaktifkan atau diturunkan grupnya —
	// mencegah tenant kehilangan akses penuh.
	if h.indukPengguna(in.IDToko, tgt.Email, tgt.NamaPengguna, tgt.Grup) {
		if grup != "" && grup != grupBypass {
			c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Akun owner toko harus tetap di grup Developer."})
			return
		}
		if status == "Nonaktif" {
			c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Akun owner toko tidak bisa dinonaktifkan."})
			return
		}
	}
	sandiBaru := false
	if in.KataSandiBaru != "" {
		if pesan := valShort(in.KataSandiBaru, "Password minimal 8 karakter", 8, 1<<30); pesan != "" {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
			return
		}
		if len(in.KataSandiBaru) > 72 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Password maksimal 72 karakter"})
			return
		}
		hash, err := auth.HashPassword(in.KataSandiBaru)
		if err != nil {
			h.internalError(c, err)
			return
		}
		updates["kata_sandi"] = hash
		sandiBaru = true
	}
	if len(updates) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Tidak ada perubahan yang dikirim"})
		return
	}
	updates["tgl_wkt_edit"] = tu.NowUTC()

	if err := h.DB.Model(&repository.Pengguna{}).Where("id = ? AND id_toko = ?", in.ID, in.IDToko).Updates(updates).Error; err != nil {
		h.internalError(c, err)
		return
	}
	detail := map[string]any{"id": tgt.ID, "namaPengguna": tgt.NamaPengguna, "email": tgt.Email}
	if status != "" {
		detail["status"] = status
	}
	if grup != "" {
		detail["grup"] = grup
	}
	if sandiBaru {
		detail["sandiBaru"] = true
	}
	_ = services.LogAktivitas(h.DB, p.Email, "TOKO_PENGGUNA_UBAH", detail, &in.IDToko)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) TokoPenggunaDelete(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	id, _ := strconv.ParseInt(c.Query("id"), 10, 64)
	idToko, _ := strconv.ParseInt(c.Query("idToko"), 10, 64)
	toko, ok := h.plTokoAda(c, idToko)
	if !ok {
		return
	}
	if id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}

	var tgt []struct {
		ID           int64  `gorm:"column:id"`
		Email        string `gorm:"column:email"`
		NamaPengguna string `gorm:"column:namaPengguna"`
		Grup         string `gorm:"column:grup"`
	}
	if err := h.DB.Model(&repository.Pengguna{}).
		Select("id, email, nama_pengguna AS namaPengguna, grup").
		Where("id = ? AND id_toko = ?", id, idToko).Find(&tgt).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(tgt) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Pengguna tidak ditemukan."})
		return
	}
	induk := toko.EmailOwner != "" && tgt[0].Email == toko.EmailOwner
	if !induk && tgt[0].NamaPengguna == "owner" && tgt[0].Grup == grupBypass {
		induk = true
	}
	// Jangan biarkan toko kehilangan seluruh akun Developer: owner hanya boleh
	// dihapus bila masih ada Developer lain.
	if induk {
		var sisa int64
		if err := h.DB.Model(&repository.Pengguna{}).
			Where("id_toko = ? AND grup = ? AND id <> ?", idToko, grupBypass, id).
			Count(&sisa).Error; err != nil {
			h.internalError(c, err)
			return
		}
		if sisa == 0 {
			c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Tidak bisa menghapus owner terakhir toko. Angkat Developer lain terlebih dahulu."})
			return
		}
	}
	if err := h.DB.Where("id = ? AND id_toko = ?", id, idToko).Delete(&repository.Pengguna{}).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Pengguna masih terhubung data transaksi."})
		return
	}
	detail := map[string]any{
		"id": tgt[0].ID, "namaPengguna": tgt[0].NamaPengguna, "email": tgt[0].Email,
	}
	if induk {
		detail["induk"] = true
	}
	_ = services.LogAktivitas(h.DB, p.Email, "TOKO_PENGGUNA_HAPUS", detail, &idToko)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- /api/platform/rekening ---------- */

type inRekening struct {
	NamaBank   string `json:"namaBank"`
	NoRekening string `json:"noRekening"`
	AtasNama   string `json:"atasNama"`
	IsActive   bool   `json:"isActive"`
	ID         *int64 `json:"id"`
}

func valRekening(namaBank, noRek, atasNama string) string {
	bank := strings.TrimSpace(namaBank)
	if len(bank) < 1 {
		return "Nama bank wajib diisi"
	}
	nrek := strings.TrimSpace(noRek)
	if len(nrek) < 1 {
		return "Nomor rekening wajib diisi"
	}
	an := strings.TrimSpace(atasNama)
	if len(an) < 1 {
		return "Atas nama wajib diisi"
	}
	if len(bank) > 50 || len(nrek) > 40 || len(an) > 100 {
		return "Data tidak valid"
	}
	return ""
}

func (h *Handler) RekeningGet(c *gin.Context) {
	if _, ok := h.guardPlatform(c); !ok {
		return
	}
	lp := parseListQuery(c, 10, 100)
	kond := "1=1"
	args := []any{}
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kond = "(nama_bank LIKE ? OR no_rekening LIKE ? OR atas_nama LIKE ?)"
		args = append(args, pola, pola, pola)
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.SaasRekening{}).Where(kond, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []repository.SaasRekening
	qb := h.DB.Where(kond, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := qb.Order("id ASC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	keluarList(c, rows, total, lp.Paged)
}

func (h *Handler) RekeningPost(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	var in inRekening
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if pesan := valRekening(in.NamaBank, in.NoRekening, in.AtasNama); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	row := repository.SaasRekening{
		NamaBank: strings.TrimSpace(in.NamaBank), NoRekening: strings.TrimSpace(in.NoRekening),
		AtasNama: strings.TrimSpace(in.AtasNama), IsActive: in.IsActive,
	}
	if err := h.DB.Create(&row).Error; err != nil {
		h.internalError(c, err)
		return
	}
	actor := p.Email
	if actor == "" {
		actor = "platform"
	}
	_ = services.LogAktivitas(h.DB, actor, "REKENING_TAMBAH", map[string]any{"id": row.ID, "bank": strings.TrimSpace(in.NamaBank)}, nil)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) RekeningPatch(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	var in inRekening
	if err := c.ShouldBindJSON(&in); err != nil || in.ID == nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if pesan := valRekening(in.NamaBank, in.NoRekening, in.AtasNama); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	if err := h.DB.Model(&repository.SaasRekening{}).Where("id = ?", *in.ID).Updates(map[string]any{
		"nama_bank":   strings.TrimSpace(in.NamaBank),
		"no_rekening": strings.TrimSpace(in.NoRekening),
		"atas_nama":   strings.TrimSpace(in.AtasNama),
		"is_active":   in.IsActive,
	}).Error; err != nil {
		h.internalError(c, err)
		return
	}
	actor := p.Email
	if actor == "" {
		actor = "platform"
	}
	_ = services.LogAktivitas(h.DB, actor, "REKENING_UBAH", map[string]any{"id": *in.ID}, nil)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) RekeningDelete(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	id, _ := strconv.ParseInt(c.Query("id"), 10, 64)
	if id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}
	if err := h.DB.Where("id = ?", id).Delete(&repository.SaasRekening{}).Error; err != nil {
		h.internalError(c, err)
		return
	}
	actor := p.Email
	if actor == "" {
		actor = "platform"
	}
	_ = services.LogAktivitas(h.DB, actor, "REKENING_HAPUS", map[string]any{"id": id}, nil)
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- /api/platform/invoice ---------- */

func (h *Handler) InvoiceGet(c *gin.Context) {
	if _, ok := h.guardPlatform(c); !ok {
		return
	}
	status := c.Query("status")
	idTokoQ := c.Query("idtoko")
	lp := parseListQuery(c, 10, 100)

	var ket []string
	args := []any{}
	if status != "" {
		ket = append(ket, "status = ?")
		args = append(args, status)
	}
	if idTokoQ != "" {
		if v, err := strconv.ParseInt(idTokoQ, 10, 64); err == nil && v > 0 {
			ket = append(ket, "id_toko = ?")
			args = append(args, v)
		}
	}
	if lp.Q != "" {
		ket = append(ket, "nomor_invoice LIKE ?")
		args = append(args, polaLike(lp.Q))
	}
	kondisi := ""
	if len(ket) > 0 {
		kondisi = strings.Join(ket, " AND ")
	}

	var total int64
	if lp.Paged {
		cb := h.DB.Model(&repository.SaasInvoice{})
		if kondisi != "" {
			cb = cb.Where(kondisi, args...)
		}
		if err := cb.Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []repository.SaasInvoice
	dbq := h.DB.Order("id DESC")
	if kondisi != "" {
		dbq = dbq.Where(kondisi, args...)
	}
	if lp.Paged {
		dbq = dbq.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := dbq.Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}

	type tokoRow struct {
		ID   int64  `gorm:"column:id"`
		Slug string `gorm:"column:slug"`
		Nama string `gorm:"column:nama"`
	}
	var tokoRows []tokoRow
	if err := h.DB.Table("saas_toko").Select("id, slug, nama_toko AS nama").Find(&tokoRows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	tokoMap := map[int64]tokoRow{}
	for _, tt := range tokoRows {
		tokoMap[tt.ID] = tt
	}

	out := make([]gin.H, 0, len(rows))
	for _, inv := range rows {
		var toko any
		if t, ada := tokoMap[inv.IDToko]; ada {
			toko = gin.H{"id": t.ID, "slug": t.Slug, "nama": t.Nama}
		}
		out = append(out, gin.H{
			"id": inv.ID, "nomorInvoice": inv.NomorInvoice, "idToko": inv.IDToko,
			"idLangganan": inv.IDLangganan, "periode": inv.Periode,
			"jumlah": inv.Jumlah, "total": inv.Total, "status": inv.Status,
			"jatuhTempo": inv.JatuhTempo, "metodePembayaran": inv.MetodeBayar,
			"buktiBayaran": inv.BuktiBayaran, "diverifikasiOleh": inv.DiverifikasiOleh,
			"verifiedAt": inv.VerifiedAt, "catatan": inv.Catatan, "dibuatPada": inv.DibuatPada,
			"buktiUrl": fotoUrl(inv.BuktiBayaran), "toko": toko,
		})
	}
	keluarList(c, out, total, lp.Paged)
}

type inInvoiceAksi struct {
	Aksi      string  `json:"aksi"`
	IDToko    *int64  `json:"idToko"`
	Periode   *string `json:"periode"`
	IDInvoice *int64  `json:"idInvoice"`
	Alasan    *string `json:"alasan"`
}

func (h *Handler) InvoicePatch(c *gin.Context) {
	p, ok := h.guardPlatform(c)
	if !ok {
		return
	}
	actor := p.Email
	if actor == "" {
		actor = "platform"
	}

	var in inInvoiceAksi
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	switch in.Aksi {
	case "generate":
		if in.IDToko == nil || *in.IDToko <= 0 || in.Periode == nil {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		periode := *in.Periode
		if len(periode) != 7 || periode[4] != '-' || !isYYYYMM(periode) {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format periode YYYY-MM"})
			return
		}
		hasil, err := services.BuatInvoice(h.DB, *in.IDToko, periode)
		if err != nil {
			pesan := "Gagal memproses invoice."
			if err.Error() == "Toko belum memiliki langganan/paket." || err.Error() == "Belum ada langganan untuk diperpanjang." {
				pesan = err.Error()
			} else {
				logErr(err)
			}
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
			return
		}
		tokoId := *in.IDToko
		_ = services.LogAktivitas(h.DB, actor, "INVOICE_GENERATE", map[string]any{
			"nomorInvoice": hasil.NomorInvoice, "total": hasil.Total, "sudahAda": hasil.SudahAda, "periode": periode,
		}, &tokoId)
		if hasil.SudahAda {
			c.JSON(http.StatusOK, gin.H{"ok": true, "pesan": "Invoice " + hasil.NomorInvoice + " untuk periode itu sudah ada."})
			return
		}
		c.JSON(http.StatusOK, gin.H{"ok": true, "data": hasil})
		return

	case "verifikasi", "tolak", "batalkan":
		if in.IDInvoice == nil || *in.IDInvoice <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		if in.Aksi == "tolak" {
			alasan := ""
			if in.Alasan != nil {
				alasan = strings.TrimSpace(*in.Alasan)
			}
			if len(alasan) < 3 {
				c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Alasan wajib diisi"})
				return
			}
		}

		var invs []repository.SaasInvoice
		if err := h.DB.Where("id = ?", *in.IDInvoice).Find(&invs).Error; err != nil {
			h.internalError(c, err)
			return
		}
		if len(invs) == 0 {
			c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Invoice tidak ditemukan."})
			return
		}
		inv := invs[0]

		switch in.Aksi {
		case "verifikasi":
			if inv.Status != "MENUNGGU_VERIFIKASI" {
				c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Invoice berstatus " + inv.Status + ". Hanya MENUNGGU_VERIFIKASI yang bisa diverifikasi."})
				return
			}
			var perpanjangan map[string]string
			uid := p.UserID
			err := h.DB.Transaction(func(tx *gorm.DB) error {
				if err := kunciToko(tx, inv.IDToko); err != nil {
					return err
				}
				var status []string
				if err := tx.Model(&repository.SaasInvoice{}).Select("status").
					Where("id = ? AND id_toko = ?", inv.ID, inv.IDToko).Find(&status).Error; err != nil {
					return err
				}
				if len(status) == 0 {
					return errAksiInvoice{code: http.StatusNotFound, pesan: "Invoice tidak ditemukan."}
				}
				if status[0] != "MENUNGGU_VERIFIKASI" {
					return errAksiInvoice{code: http.StatusConflict, pesan: "Invoice berstatus " + status[0] + ". Hanya MENUNGGU_VERIFIKASI yang bisa diverifikasi."}
				}
				hasilUpdate := tx.Model(&repository.SaasInvoice{}).
					Where("id = ? AND id_toko = ? AND status = ?", inv.ID, inv.IDToko, "MENUNGGU_VERIFIKASI").
					Updates(map[string]any{
						"status": "PAID", "diverifikasi_oleh": &uid, "verified_at": tu.NowUTC(),
					})
				if hasilUpdate.Error != nil {
					return hasilUpdate.Error
				}
				if hasilUpdate.RowsAffected == 0 {
					return errAksiInvoice{code: http.StatusConflict, pesan: "Invoice sudah diproses."}
				}
				var e error
				perpanjangan, e = services.PerpanjangLangganan(tx, inv.IDToko, 30)
				return e
			})
			if err != nil {
				var ea errAksiInvoice
				if errors.As(err, &ea) {
					c.JSON(ea.code, gin.H{"ok": false, "pesan": ea.pesan})
					return
				}
				pesan := "Gagal memproses invoice."
				if err.Error() == "Belum ada langganan untuk diperpanjang." {
					pesan = err.Error()
				} else {
					logErr(err)
				}
				c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
				return
			}
			_ = services.LogAktivitas(h.DB, actor, "INVOICE_VERIFIKASI", map[string]any{
				"invoice": inv.NomorInvoice, "perpanjangSampai": perpanjangan["tglBerakhirBaru"],
			}, &inv.IDToko)
			c.JSON(http.StatusOK, gin.H{"ok": true, "data": perpanjangan})
			return

		case "tolak":
			if inv.Status != "MENUNGGU_VERIFIKASI" {
				c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Invoice berstatus " + inv.Status + "."})
				return
			}
			alasan := strings.TrimSpace(*in.Alasan)
			hasilUpdate := h.DB.Model(&repository.SaasInvoice{}).
				Where("id = ? AND id_toko = ? AND status = ?", inv.ID, inv.IDToko, "MENUNGGU_VERIFIKASI").
				Updates(map[string]any{"status": "UNPAID", "catatan": alasan})
			if hasilUpdate.Error != nil {
				h.internalError(c, hasilUpdate.Error)
				return
			}
			if hasilUpdate.RowsAffected == 0 {
				c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Invoice sudah diproses."})
				return
			}
			_ = services.LogAktivitas(h.DB, actor, "INVOICE_TOLAK", map[string]any{
				"invoice": inv.NomorInvoice, "alasan": alasan,
			}, &inv.IDToko)
			c.JSON(http.StatusOK, gin.H{"ok": true})
			return

		default: // batalkan
			hasilUpdate := h.DB.Model(&repository.SaasInvoice{}).
				Where("id = ? AND id_toko = ? AND status IN ?", inv.ID, inv.IDToko, []string{"UNPAID", "OVERDUE"}).
				Update("status", "DIBATALKAN")
			if hasilUpdate.Error != nil {
				h.internalError(c, hasilUpdate.Error)
				return
			}
			if hasilUpdate.RowsAffected == 0 {
				c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Hanya invoice UNPAID atau OVERDUE yang bisa dibatalkan."})
				return
			}
			_ = services.LogAktivitas(h.DB, actor, "INVOICE_BATALKAN", map[string]any{
				"invoice": inv.NomorInvoice,
			}, &inv.IDToko)
			c.JSON(http.StatusOK, gin.H{"ok": true})
			return
		}

	default:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
	}
}

/* ---------- /api/platform/log ---------- */

func (h *Handler) PlatformLogGet(c *gin.Context) {
	if _, ok := h.guardPlatform(c); !ok {
		return
	}
	lp := parseListQuery(c, 10, 100)
	kond := "1=1"
	args := []any{}
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kond = "(actor LIKE ? OR aksi LIKE ?)"
		args = append(args, pola, pola)
	}
	if idTokoQ := c.Query("idtoko"); idTokoQ != "" {
		if v, err := strconv.ParseInt(idTokoQ, 10, 64); err == nil && v > 0 {
			kond += " AND id_toko = ?"
			args = append(args, v)
		}
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.SaasLogAktivitas{}).Where(kond, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []repository.SaasLogAktivitas
	qb := h.DB.Where(kond, args...)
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

/* ---------- bantu ---------- */

func jsonQuote(s string) string {
	// sangat ringkas: escape \ " dan kontrol dasar via strconv
	return "\"" + escapeJSON(s) + "\""
}

func escapeJSON(s string) string {
	b := strings.Builder{}
	for _, r := range s {
		switch r {
		case '"':
			b.WriteString(`\"`)
		case '\\':
			b.WriteString(`\\`)
		case '\n':
			b.WriteString(`\n`)
		case '\r':
			b.WriteString(`\r`)
		case '\t':
			b.WriteString(`\t`)
		default:
			b.WriteRune(r)
		}
	}
	return b.String()
}

func isYYYYMM(v string) bool {
	if len(v) != 7 {
		return false
	}
	for i, r := range v {
		if i == 4 {
			if r != '-' {
				return false
			}
			continue
		}
		if r < '0' || r > '9' {
			return false
		}
	}
	return true
}

var _ = time.Now
