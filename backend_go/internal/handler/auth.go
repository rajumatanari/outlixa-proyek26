package handler

import (
	crand "crypto/rand"
	"crypto/subtle"
	"encoding/binary"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"stronex/backend/internal/auth"
	"stronex/backend/internal/config"
	"stronex/backend/internal/repository"
	"stronex/backend/internal/services"
	tu "stronex/backend/internal/timeutil"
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
	Email    string `json:"email"`
	Password string `json:"password"`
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
	if !cekLimit(c, limitLoginIP, "ip:"+c.ClientIP()) {
		return
	}
	// Kunci per IP+email: serangan dari satu IP tidak mengunci akun korban
	// untuk semua IP lain (mencegah DoS lockout lintas jaringan).
	if !cekLimit(c, limitLoginEmail, "email:"+strings.ToLower(email)+"|ip:"+c.ClientIP()) {
		return
	}

	/* ---- Akun user TOKO (login publik hanya untuk toko) ---- */
	var kandidat []repository.Pengguna
	if err := h.DB.Where("email = ?", email).Limit(2).Find(&kandidat).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(kandidat) == 0 {
		// Sama seperti Node: user kosong/password salah = satu pesan.
		c.JSON(http.StatusUnauthorized, gin.H{
			"ok":    false,
			"pesan": "Email atau password salah! Atau akun tidak aktif.",
		})
		return
	}
	if len(kandidat) > 1 {
		// Email ganda (data legacy) tidak boleh menebak tenant mana pun.
		log.Printf("login: email %q terdaftar %d kali; perbaiki data duplikat", email, len(kandidat))
		c.JSON(http.StatusConflict, gin.H{
			"ok":    false,
			"pesan": "Email terdaftar lebih dari satu akun. Hubungi pengelola toko.",
		})
		return
	}
	user := kandidat[0]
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

	// Upgrade hash legacy (MD5→…→SHA1) ke bcrypt setelah login berhasil.
	if auth.NeedsRehash(user.KataSandi) {
		if baru, errBaru := auth.HashPassword(in.Password); errBaru == nil {
			if errUpdate := h.DB.Model(&repository.Pengguna{}).
				Where("id = ?", user.ID).Update("kata_sandi", baru).Error; errUpdate != nil {
				log.Printf("rehash password user %d: %v", user.ID, errUpdate)
			} else {
				user.KataSandi = baru
			}
		}
	}

	toko := repository.Toko{}
	if err := h.DB.First(&toko, user.IDToko).Error; err != nil {
		h.internalError(c, err)
		return
	}

	// Update terakhir_login + metadata jaringan/perangkat.
	meta := ambilLoginMeta(c.Request.Context(), c.ClientIP(), c.Request.UserAgent())
	if err := h.DB.Model(&repository.Pengguna{}).
		Where("id = ?", user.ID).
		Updates(map[string]any{
			"terakhir_login": tu.NowUTC(),
			"ip_login":       meta.IP,
			"negara_login":   meta.Negara,
			"isp_login":      meta.ISP,
			"device_login":   meta.Device,
		}).Error; err != nil {
		h.internalError(c, err)
		return
	}
	_ = services.LogAktivitas(h.DB, user.Email, "LOGIN_TOKO", map[string]any{
		"userId": user.ID, "namaPengguna": user.NamaPengguna, "email": user.Email,
		"ip": meta.IP, "negara": meta.Negara, "isp": meta.ISP, "device": meta.Device,
	}, &user.IDToko)

	namaLengkap := user.NamaPengguna
	if user.NamaLengkap != nil && *user.NamaLengkap != "" {
		namaLengkap = *user.NamaLengkap
	}
	slug := toko.Slug
	h.setSession(c, auth.SessionPayload{
		UserID:          user.ID,
		TokoID:          &user.IDToko,
		Slug:            &slug,
		Email:           user.Email,
		NamaPengguna:    user.NamaPengguna,
		NamaLengkap:     namaLengkap,
		Grup:            user.Grup,
		Role:            "TOKO",
		SesiFingerprint: auth.Fingerprint(user.KataSandi),
	})
	c.JSON(http.StatusOK, gin.H{"ok": true, "redirect": "/pos/dashboard"})
}

/*
LoginPengelola — endpoint rahasia untuk akun PLATFORM (pengelola).

	Dipanggil hanya dari halaman login tersembunyi; login publik (/api/auth/login)
	tidak lagi menerima akun platform.
*/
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
	if !cekLimit(c, limitPengelolaIP, "ip:"+c.ClientIP()) {
		return
	}
	if !cekLimit(c, limitPengelolaEmail, "email:"+strings.ToLower(email)+"|ip:"+c.ClientIP()) {
		return
	}

	admin := repository.AdminPlatform{}
	if err := h.DB.Where("LOWER(email) = ?", strings.ToLower(email)).First(&admin).Error; err != nil {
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
	if auth.NeedsRehash(admin.KataSandi) {
		if baru, errBaru := auth.HashPassword(in.Password); errBaru == nil {
			if errUpdate := h.DB.Model(&repository.AdminPlatform{}).
				Where("id = ?", admin.ID).Update("kata_sandi", baru).Error; errUpdate != nil {
				log.Printf("rehash password admin %d: %v", admin.ID, errUpdate)
			} else {
				admin.KataSandi = baru
			}
		}
	}
	meta := ambilLoginMeta(c.Request.Context(), c.ClientIP(), c.Request.UserAgent())
	if err := h.DB.Model(&repository.AdminPlatform{}).
		Where("id = ?", admin.ID).
		Updates(map[string]any{
			"terakhir_login": tu.NowUTC(),
			"ip_login":       meta.IP,
			"negara_login":   meta.Negara,
			"isp_login":      meta.ISP,
			"device_login":   meta.Device,
		}).Error; err != nil {
		h.internalError(c, err)
		return
	}
	_ = services.LogAktivitas(h.DB, admin.Email, "LOGIN_PENGELOLA", map[string]any{
		"userId": admin.ID, "nama": admin.Nama, "email": admin.Email,
		"ip": meta.IP, "negara": meta.Negara, "isp": meta.ISP, "device": meta.Device,
	}, nil)
	h.setSession(c, auth.SessionPayload{
		UserID:          admin.ID,
		TokoID:          nil,
		Slug:            nil,
		Email:           admin.Email,
		NamaPengguna:    "superadmin",
		NamaLengkap:     admin.Nama,
		Grup:            "PLATFORM",
		Role:            "PLATFORM",
		SesiFingerprint: auth.Fingerprint(admin.KataSandi),
	})
	c.JSON(http.StatusOK, gin.H{"ok": true, "redirect": "/platform/dashboard"})
}

/*
	Me — {ok, data|pesanan} konten identik Node + extra frontend murni

(TOKO): toko, izin grup, langganan efektif. Node takkan turut usang —
frontend kini only memakai respons ini untuk guard halaman.
*/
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
	const kunciSesi = "sesi_payload"
	if v, ada := c.Get(kunciSesi); ada {
		if v == nil {
			return nil, false
		}
		if p, ok := v.(*auth.SessionPayload); ok {
			return p, true
		}
		return nil, false
	}
	tolak := func() (*auth.SessionPayload, bool) {
		c.Set(kunciSesi, nil)
		return nil, false
	}

	tokenStr, err := c.Cookie(auth.CookieName)
	if err != nil || tokenStr == "" {
		return tolak()
	}
	p, err := auth.Verify(h.Cfg.JWTSecret, tokenStr)
	if err != nil {
		return tolak()
	}
	if p.SesiFingerprint == "" {
		// Token keluaran versi lama tanpa sidik jari: paksa login ulang.
		return tolak()
	}

	switch p.Role {
	case "TOKO":
		if p.TokoID == nil {
			return tolak()
		}
		var u repository.Pengguna
		if err := h.DB.Select("id, id_toko, grup, status_user, kata_sandi").
			Where("id = ?", p.UserID).First(&u).Error; err != nil {
			return tolak()
		}
		if u.IDToko != *p.TokoID || u.StatusUser != "Aktif" {
			return tolak()
		}
		if subtle.ConstantTimeCompare([]byte(p.SesiFingerprint), []byte(auth.Fingerprint(u.KataSandi))) != 1 {
			return tolak() // password berubah / akun dihapus
		}
		// Grup diambil dari DB agar perubahan hak akses langsung berlaku.
		p.Grup = u.Grup
	case "PLATFORM":
		var a repository.AdminPlatform
		if err := h.DB.Select("id, nama, email, status_aktif, kata_sandi").
			Where("id = ?", p.UserID).First(&a).Error; err != nil {
			return tolak()
		}
		if !a.StatusAktif {
			return tolak()
		}
		if subtle.ConstantTimeCompare([]byte(p.SesiFingerprint), []byte(auth.Fingerprint(a.KataSandi))) != 1 {
			return tolak()
		}
		p.Email = a.Email
		p.NamaLengkap = a.Nama
	default:
		return tolak()
	}

	c.Set(kunciSesi, p)
	return p, true
}

func (h *Handler) internalError(c *gin.Context, err error) {
	log.Printf("internal error: %v", err)
	c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"ok": false, "pesan": "Terjadi kesalahan server."})
}

/* ---------- POST /api/auth/register (port route.ts register) ---------- */

// izinDefaultRegister: matriks izin awal toko baru. Developer penuh; grup
// non-Developer tidak mendapat izin hapus atau pengelolaan menu/hak akses.
func izinDefaultRegister(namaGrup, kode string) (tampil, simpan, ubah, hapus string) {
	const t, f = "True", "False"
	if namaGrup == grupBypass {
		return t, t, t, t
	}
	if strings.HasPrefix(kode, "nav_hapus") {
		return f, f, f, f
	}
	switch kode {
	case "nav_menu", "nav_hak_akses", "nav_reset_data", "nav_import_db", "nav_export_db":
		return t, f, f, f
	}
	return t, t, f, f
}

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
	if !cekLimit(c, limitRegisterIP, "ip:"+c.ClientIP()) {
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
	case len(in.Password) < 8:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Password minimal 8 karakter"})
		return
	case len(in.Password) > 72:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Password maksimal 72 karakter"})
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

	var toko repository.SaasToko
	var owner repository.Pengguna
	var err error
	err = h.DB.Transaction(func(tx *gorm.DB) error {
		// 1. Toko
		toko = repository.SaasToko{
			Slug: slug, NamaToko: namaToko, EmailOwner: emailOwner,
			Status: "TRIAL", TrialSampai: trialSampai, DibuatPada: dibuatPada,
		}
		if err := tx.Create(&toko).Error; err != nil {
			return err
		}

		// 2. Owner (namaPengguna "owner", grup Developer = full)
		password, err := auth.HashPassword(in.Password)
		if err != nil {
			return err
		}
		nl := namaLengkap
		owner = repository.Pengguna{
			IDToko: toko.ID, NamaPengguna: "owner", Email: emailOwner,
			KataSandi: password, NamaLengkap: &nl, Grup: "Developer",
			TglWktSimpan: dibuatPada, StatusUser: "Aktif",
		}
		if err := tx.Create(&owner).Error; err != nil {
			return err
		}

		// 3. Grup default + hak akses (Developer penuh; grup lain mengikuti
		// matriks aman yang sama dengan izinDefault() di seed.ts).
		grupDefault := []string{"Developer", "admin", "OP", "KASIR"}
		for _, g := range grupDefault {
			grupRow := repository.GrupPengguna{IDToko: toko.ID, NamaGrup: g}
			if err := tx.Create(&grupRow).Error; err != nil {
				return err
			}
			for _, code := range menuCodes {
				tampil, simpan, ubah, hapus := izinDefaultRegister(g, code)
				row := repository.GrupHakAkses{
					IDToko: toko.ID, IDGrup: grupRow.ID, MenuCode: code,
					Tampil: tampil, Simpan: simpan, Ubah: ubah, Hapus: hapus,
				}
				if err := tx.Create(&row).Error; err != nil {
					return err
				}
			}
		}

		// 3b. Satuan & kategori default - tanpa ini form Tambah Barang tak bisa
		// disimpan (satuan wajib dipilih) dan kasir kosong (paritas: toko Node lama
		// sudah punya data satuan; toko baru perlu data awal).
		for _, ns := range []string{"Pcs", "Box"} {
			row := repository.Satuan{IDToko: toko.ID, NamaSatuan: ns}
			if err := tx.Create(&row).Error; err != nil {
				return err
			}
		}
		if err := tx.Create(&repository.Kategori{IDToko: toko.ID, KategoriBarang: "Umum"}).Error; err != nil {
			return err
		}

		// 4. Identitas toko awal
		idn := repository.Identitas{IDToko: toko.ID, Namatoko: namaToko, Alamatemailowner: &emailOwner}
		if err := tx.Create(&idn).Error; err != nil {
			return err
		}

		// 5. Langganan TRIAL paket PRO
		var pro []repository.SaasPaket
		if err := tx.Where("kode_paket = ?", "PRO").Find(&pro).Error; err != nil {
			return err
		}
		if len(pro) > 0 {
			lang := repository.SaasLangganan{
				IDToko: toko.ID, IDPaket: pro[0].ID,
				// Node: now.toISOString().slice(0,10) → tanggal UTC
				TglMulai:    tu.DATE(now.UTC().Format("2006-01-02")),
				TglBerakhir: tu.DATE(trialEnd.UTC().Format("2006-01-02")),
				Status:      "TRIAL",
			}
			if err := tx.Create(&lang).Error; err != nil {
				return err
			}
		}
		return nil
	})
	if err != nil {
		h.internalError(c, err)
		return
	}

	// 6. Sesi otomatis
	slugDoc := toko.Slug
	h.setSession(c, auth.SessionPayload{
		UserID:          owner.ID,
		TokoID:          &toko.ID,
		Slug:            &slugDoc,
		Email:           emailOwner,
		NamaPengguna:    "owner",
		NamaLengkap:     namaLengkap,
		Grup:            "Developer",
		Role:            "TOKO",
		SesiFingerprint: auth.Fingerprint(owner.KataSandi),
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
