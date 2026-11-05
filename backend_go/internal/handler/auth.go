package handler

import (
	crand "crypto/rand"
	"encoding/binary"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"outlixa/backend/internal/auth"
	"outlixa/backend/internal/config"
	"outlixa/backend/internal/repository"
	tu "outlixa/backend/internal/timeutil"
)

var _ = gorm.ErrRecordNotFound

type Handler struct {
	DB  *gorm.DB
	Cfg config.Config
}

func New(db *gorm.DB, cfg config.Config) *Handler {
	return &Handler{DB: db, Cfg: cfg}
}

type loginInput struct {
	Email    string `form:"email"`
	Password string `form:"password"`
}

/*
Login — kontrak respons identik POST /api/auth/login Next.js.

	Urutan cek: akun PLATFORM dulu, lalu user TOKO.
*/
func (h *Handler) Login(c *gin.Context) {
	var in loginInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}

	// Replika loginSchema (Zod): trim email, pesan sama
	email := strings.TrimSpace(in.Email)
	switch {
	case email == "":
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Email wajib diisi"})
		return
	case !auth.ValidEmail(email):
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format email tidak valid"})
		return
	case in.Password == "":
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Password wajib diisi"})
		return
	}

	/* ---- Akun user TOKO (login publik hanya untuk toko) ---- */
	user := repository.Pengguna{}
	if err := h.DB.Where("email = ?", email).First(&user).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			// Sama seperti Node: user kosong/password salah = satu pesan.
			c.JSON(http.StatusUnauthorized, gin.H{
				"ok":    false,
				"pesan": "Email atau password salah! Atau akun tidak aktif.",
			})
			return
		}
		h.internalError(c, err)
		return
	}
	if !auth.VerifyPassword(in.Password, user.KataSandi) {
		c.JSON(http.StatusUnauthorized, gin.H{
			"ok":    false,
			"pesan": "Email atau password salah! Atau akun tidak aktif.",
		})
		return
	}
	if user.StatusUser != "Aktif" {
		c.JSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Akun tidak aktif. Hubungi pemilik toko."})
		return
	}

	toko := repository.Toko{}
	if err := h.DB.First(&toko, user.IDToko).Error; err != nil {
		h.internalError(c, err)
		return
	}

	// Update terakhir_login (pola sistem lama)
	if err := h.DB.Model(&repository.Pengguna{}).
		Where("id = ?", user.ID).
		Update("terakhir_login", time.Now()).Error; err != nil {
		h.internalError(c, err)
		return
	}

	namaLengkap := user.NamaPengguna
	if user.NamaLengkap != nil && *user.NamaLengkap != "" {
		namaLengkap = *user.NamaLengkap
	}
	slug := toko.Slug
	h.setSession(c, auth.SessionPayload{
		UserID:       user.ID,
		TokoID:       &user.IDToko,
		Slug:         &slug,
		Email:        user.Email,
		NamaPengguna: user.NamaPengguna,
		NamaLengkap:  namaLengkap,
		Grup:         user.Grup,
		Role:         "TOKO",
	})
	c.JSON(http.StatusOK, gin.H{"ok": true, "redirect": "/pos/dashboard"})
}

/* LoginPengelola — endpoint rahasia untuk akun PLATFORM (pengelola).
   Dipanggil hanya dari halaman login tersembunyi; login publik (/api/auth/login)
   tidak lagi menerima akun platform. */
func (h *Handler) LoginPengelola(c *gin.Context) {
	var in loginInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	email := strings.TrimSpace(in.Email)
	switch {
	case email == "":
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Email wajib diisi"})
		return
	case !auth.ValidEmail(email):
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format email tidak valid"})
		return
	case in.Password == "":
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Password wajib diisi"})
		return
	}

	admin := repository.AdminPlatform{}
	if err := h.DB.Where("email = ?", email).First(&admin).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Email atau password salah!"})
			return
		}
		h.internalError(c, err)
		return
	}
	if !admin.StatusAktif {
		c.JSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Akun tidak aktif."})
		return
	}
	if !auth.VerifyPassword(in.Password, admin.KataSandi) {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Email atau password salah!"})
		return
	}
	h.setSession(c, auth.SessionPayload{
		UserID:       admin.ID,
		TokoID:       nil,
		Slug:         nil,
		Email:        admin.Email,
		NamaPengguna: "superadmin",
		NamaLengkap:  admin.Nama,
		Grup:         "PLATFORM",
		Role:         "PLATFORM",
	})
	c.JSON(http.StatusOK, gin.H{"ok": true, "redirect": "/platform/dashboard"})
}

/* Me — {ok, data|pesanan} konten identik Node + extra frontend murni
(TOKO): toko, izin grup, langganan efektif. Node takkan turut usang —
frontend kini only memakai respons ini untuk guard halaman. */
func (h *Handler) Me(c *gin.Context) {
	p, ok := h.session(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login"})
		return
	}
	data := gin.H{
		"userId": p.UserID, "tokoId": p.TokoID, "slug": p.Slug, "email": p.Email,
		"namaPengguna": p.NamaPengguna, "namaLengkap": p.NamaLengkap, "grup": p.Grup, "role": p.Role,
	}
	if p.Role == "TOKO" && p.TokoID != nil {
		tokoId := *p.TokoID
		toko := repository.Toko{}
		if err := h.DB.First(&toko, tokoId).Error; err != nil && err != gorm.ErrRecordNotFound {
			h.internalError(c, err)
			return
		}
		izin := map[string]Izin{}
		if err := h.loadIzinGrup(tokoId, p.Grup, izin); err != nil {
			h.internalError(c, err)
			return
		}
		petaIzin := map[string]gin.H{}
		for kode, iz := range izin {
			petaIzin[kode] = gin.H{"tampil": iz.Tampil, "simpan": iz.Simpan, "ubah": iz.Ubah, "hapus": iz.Hapus}
		}
		if lang, err := h.checkLangganan(tokoId); err != nil {
			h.internalError(c, err)
			return
		} else {
			data["langganan"] = lang
		}
		if toko.ID != 0 {
			data["toko"] = gin.H{"id": toko.ID, "slug": toko.Slug, "namaToko": toko.NamaToko}
		}
		data["izin"] = petaIzin
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": data})
}

/* Logout — kontrak identik POST /api/auth/logout: hapus cookie. */
func (h *Handler) Logout(c *gin.Context) {
	http.SetCookie(c.Writer, &http.Cookie{
		Name:     auth.CookieName,
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   h.Cfg.Secure,
		SameSite: http.SameSiteLaxMode,
	})
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* --- bantu --- */

// setSession: menyetel cookie HttpOnly, exp ikut 00.00 WIB (backend-go.md §4).
func (h *Handler) setSession(c *gin.Context, p auth.SessionPayload) {
	token, err := auth.Sign(h.Cfg.JWTSecret, p)
	if err != nil {
		h.internalError(c, err)
		return
	}
	http.SetCookie(c.Writer, &http.Cookie{
		Name:     auth.CookieName,
		Value:    token,
		Path:     "/",
		MaxAge:   auth.CookieMaxAge(),
		HttpOnly: true,
		Secure:   h.Cfg.Secure,
		SameSite: http.SameSiteLaxMode,
	})
}

func (h *Handler) session(c *gin.Context) (*auth.SessionPayload, bool) {
	tokenStr, err := c.Cookie(auth.CookieName)
	if err != nil || tokenStr == "" {
		return nil, false
	}
	p, err := auth.Verify(h.Cfg.JWTSecret, tokenStr)
	if err != nil {
		return nil, false
	}
	return p, true
}

func (h *Handler) internalError(c *gin.Context, err error) {
	log.Printf("internal error: %v", err)
	c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"ok": false, "pesan": "Terjadi kesalahan server."})
}

/* ---------- POST /api/auth/register (port route.ts register) ---------- */

type inRegister struct {
	NamaToko           string `json:"namaToko"`
	EmailOwner         string `json:"emailOwner"`
	NamaLengkap        string `json:"namaLengkap"`
	Password           string `json:"password"`
	KonfirmasiPassword string `json:"konfirmasiPassword"`
}

func (h *Handler) Register(c *gin.Context) {
	var in inRegister
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}

	// registerSchema (zod): urutan cek sama
	namaToko := strings.TrimSpace(in.NamaToko)
	switch {
	case len(namaToko) < 3:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Nama toko minimal 3 karakter"})
		return
	case len(namaToko) > 150:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(150)})
		return
	case !auth.ValidEmail(strings.TrimSpace(in.EmailOwner)):
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format email tidak valid"})
		return
	}
	namaLengkap := strings.TrimSpace(in.NamaLengkap)
	switch {
	case len(namaLengkap) < 3:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Nama lengkap minimal 3 karakter"})
		return
	case len(namaLengkap) > 50:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(50)})
		return
	case len(in.Password) < 6:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Password minimal 6 karakter"})
		return
	case in.Password != in.KonfirmasiPassword:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Konfirmasi password tidak sama"})
		return
	}
	emailOwner := strings.TrimSpace(in.EmailOwner)

	// Email unik global
	var emailAda []int64
	if err := h.DB.Model(&repository.Pengguna{}).Select("id").Where("email = ?", emailOwner).Find(&emailAda).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(emailAda) > 0 {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Email sudah terdaftar. Gunakan email lain."})
		return
	}

	// Slug unik (buatSlug + 20x percobaan angka random)
	slug := buatSlug(namaToko)
	if slug == "" {
		slug = "toko"
	}
	base := slug
	for i := 0; i < 20; i++ {
		var ada []int64
		if err := h.DB.Model(&repository.SaasToko{}).Select("id").Where("slug = ?", slug).Find(&ada).Error; err != nil {
			h.internalError(c, err)
			return
		}
		if len(ada) == 0 {
			break
		}
		slug = base + "-" + strconv.FormatInt(int64(randInt(100, 999)), 10)
	}

	now := time.Now()
	trialEnd := now.Add(time.Duration(h.Cfg.TrialDays) * 24 * time.Hour)
	dibuatPada, trialSampai := tu.NewDT(now), tu.NewDT(trialEnd)

	// 1. Toko
	toko := repository.SaasToko{
		Slug: slug, NamaToko: namaToko, EmailOwner: emailOwner,
		Status: "TRIAL", TrialSampai: trialSampai, DibuatPada: dibuatPada,
	}
	if err := h.DB.Create(&toko).Error; err != nil {
		h.internalError(c, err)
		return
	}

	// 2. Owner (namaPengguna "owner", grup Developer = full)
	password, err := auth.HashPassword(in.Password)
	if err != nil {
		h.internalError(c, err)
		return
	}
	nl := namaLengkap
	owner := repository.Pengguna{
		IDToko: toko.ID, NamaPengguna: "owner", Email: emailOwner,
		KataSandi: password, NamaLengkap: &nl, Grup: "Developer",
		TglWktSimpan: dibuatPada, StatusUser: "Aktif",
	}
	if err := h.DB.Create(&owner).Error; err != nil {
		h.internalError(c, err)
		return
	}

	// 3. Grup default + hak akses (register Node: baris berisi status "True")
	grupDefault := []string{"Developer", "admin", "OP", "KASIR"}
	for _, g := range grupDefault {
		grupRow := repository.GrupPengguna{IDToko: toko.ID, NamaGrup: g}
		if err := h.DB.Create(&grupRow).Error; err != nil {
			h.internalError(c, err)
			return
		}
		for _, code := range menuCodes {
			// Paritas Node register: hak akses True semua (kolom `status` Node tak ada
	// di tabel → Node sendiri 500; versi Go pakai kolom izin yang benar).
	row := repository.GrupHakAkses{IDToko: toko.ID, IDGrup: grupRow.ID, MenuCode: code,
		Tampil: "True", Simpan: "True", Ubah: "True", Hapus: "True"}
			if err := h.DB.Create(&row).Error; err != nil {
				h.internalError(c, err)
				return
			}
		}
	}

	// 3b. Satuan & kategori default - tanpa ini form Tambah Barang tak bisa
	// disimpan (satuan wajib dipilih) dan kasir kosong (paritas: toko Node lama
	// sudah punya data satuan; toko baru perlu data awal).
	for _, ns := range []string{"Pcs", "Box"} {
		row := repository.Satuan{IDToko: toko.ID, NamaSatuan: ns}
		if err := h.DB.Create(&row).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	if err := h.DB.Create(&repository.Kategori{IDToko: toko.ID, KategoriBarang: "Umum"}).Error; err != nil {
		h.internalError(c, err)
		return
	}

	// 4. Identitas toko awal
	idn := repository.Identitas{IDToko: toko.ID, Namatoko: namaToko, Alamatemailowner: &emailOwner}
	if err := h.DB.Create(&idn).Error; err != nil {
		h.internalError(c, err)
		return
	}

	// 5. Langganan TRIAL paket PRO
	var pro []repository.SaasPaket
	if err := h.DB.Where("kode_paket = ?", "PRO").Find(&pro).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(pro) > 0 {
		lang := repository.SaasLangganan{
			IDToko: toko.ID, IDPaket: pro[0].ID,
			// Node: now.toISOString().slice(0,10) → tanggal UTC
			TglMulai:    tu.DATE(now.UTC().Format("2006-01-02")),
			TglBerakhir: tu.DATE(trialEnd.UTC().Format("2006-01-02")),
			Status:      "TRIAL",
		}
		if err := h.DB.Create(&lang).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}

	// 6. Sesi otomatis
	slugDoc := toko.Slug
	h.setSession(c, auth.SessionPayload{
		UserID: owner.ID, TokoID: &toko.ID, Slug: &slugDoc,
		Email: emailOwner, NamaPengguna: "owner", NamaLengkap: namaLengkap,
		Grup: "Developer", Role: "TOKO",
	})
	c.JSON(http.StatusOK, gin.H{"ok": true, "redirect": "/pos/dashboard"})
}

// buatSlug: port buatSlug validators/auth.ts.
func buatSlug(nama string) string {
	// 1: remove [^a-z0-9\s-]; 2: \s+ → "-"; 3: -+ → "-"; 4: slice(0,70)
	var b strings.Builder
	for _, r := range strings.ToLower(nama) {
		switch {
		case (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9'):
			b.WriteRune(r)
		case r == ' ' || r == '\t' || r == '\n' || r == '\r':
			b.WriteRune(' ')
		case r == '-':
			b.WriteRune('-')
		}
	}
	tmp := b.String()
	var b2 strings.Builder
	prevDash := false
	for _, r := range tmp {
		isSpace := r == ' '
		isDash := r == '-'
		if isSpace {
			r = '-'
			isDash = true
		}
		if isDash && prevDash {
			continue
		}
		b2.WriteRune(r)
		prevDash = isDash
	}
	s := b2.String()
	if len(s) > 70 {
		s = s[:70]
	}
	return s
}

// randInt: random int [min, max] — untuk slug collision.
func randInt(min, max int) int {
	randRange := max - min
	if randRange <= 0 {
		randRange = 1
	}
	b := make([]byte, 2)
	_, _ = crand.Read(b)
	n := int(binary.BigEndian.Uint16(b))
	return min + n%(randRange+1)
}
