package handler

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"outlixa/backend/internal/auth"
	"outlixa/backend/internal/repository"
	tu "outlixa/backend/internal/timeutil"
)

/* ---------- Pengguna ---------- */

func valShort(s, m string, mn, mx int) string {
	v := strings.TrimSpace(s)
	if len(v) < mn {
		return m
	}
	if len(v) > mx {
		return zmaxDefault(mx)
	}
	return ""
}

type inPengguna struct {
	NamaPengguna       string `json:"namaPengguna"`
	Email              string `json:"email"`
	KataSandi          string `json:"kataSandi"`
	UlangiKataSandi    string `json:"ulangiKataSandi"`
	NamaLengkap        string `json:"namaLengkap"`
	Grup               string `json:"grup"`
	StatusUser         string `json:"statusUser"`
	KataSandiBaru      string `json:"kataSandiBaru"`
	KonfirmasiKataSandi string `json:"konfirmasiKataSandi"`
	ID                 int64  `json:"id"`
}

func (h *Handler) PenggunaGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	type rowJoin struct {
		ID            int64   `gorm:"column:id" json:"id"`
		NamaPengguna  string  `gorm:"column:namaPengguna" json:"namaPengguna"`
		Email         string  `gorm:"column:email" json:"email"`
		NamaLengkap   *string `gorm:"column:namaLengkap" json:"namaLengkap"`
		Grup          string  `gorm:"column:grup" json:"grup"`
		StatusUser    string  `gorm:"column:statusUser" json:"statusUser"`
		TerakhirLogin tu.DT   `gorm:"column:terakhirLogin" json:"terakhirLogin"`
		Induk         bool    `gorm:"column:induk" json:"induk"`
	}
	lp := parseListQuery(c, 10, 100)
	kond := "id_toko = ?"
	args := []any{g.TokoID}
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kond += " AND (nama_pengguna LIKE ? OR email LIKE ? OR nama_lengkap LIKE ? OR grup LIKE ?)"
		args = append(args, pola, pola, pola, pola)
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.Pengguna{}).Where(kond, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []rowJoin
	qb := h.DB.Table("outlixa_pengguna").
		Select("id, nama_pengguna AS namaPengguna, email, nama_lengkap AS namaLengkap, grup, status_user AS statusUser, terakhir_login AS terakhirLogin").
		Where(kond, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := qb.Order("id ASC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	// Akun induk: email sama dengan email_owner toko (registrant) ATAU
	// namaPengguna "owner" grup Developer. Anak = anggota lain (KASIR/OP/admin).
	var tokoRow struct {
		EmailOwner string `gorm:"column:email_owner"`
	}
	if err := h.DB.Model(&repository.SaasToko{}).Select("email_owner").
		Where("id = ?", g.TokoID).First(&tokoRow).Error; err == nil {
		for i := range rows {
			induk := tokoRow.EmailOwner != "" && rows[i].Email == tokoRow.EmailOwner
			if !induk && rows[i].NamaPengguna == "owner" && rows[i].Grup == grupBypass {
				induk = true
			}
			rows[i].Induk = induk
		}
	}
	var grups []repository.GrupPengguna
	if err := h.DB.Where("id_toko = ?", g.TokoID).Order("id ASC").Find(&grups).Error; err != nil {
		h.internalError(c, err)
		return
	}
	resp := gin.H{"ok": true, "data": rows, "grups": grups}
	if lp.Paged {
		resp["total"] = total
	}
	c.JSON(http.StatusOK, resp)
}

func (h *Handler) PenggunaPost(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_pengguna", "simpan")
	if !ok {
		return
	}
	tokoId := g.TokoID
	var in inPengguna
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if pesan := valShort(in.NamaPengguna, "Username minimal 3 karakter", 3, 50); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	email := strings.TrimSpace(in.Email)
	if email == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format email tidak valid"})
		return
	}
	if !validEmailBasic(email) {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format email tidak valid"})
		return
	}
	if pesan := valShort(in.KataSandi, "Password minimal 6 karakter", 6, 1<<30); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	if len(in.KataSandi) > 72 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Password maksimal 72 karakter"})
		return
	}
	// Ulangi password (konfirmasi) — dicentang bila dikirim (paritas register).
	if in.UlangiKataSandi != "" && in.UlangiKataSandi != in.KataSandi {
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

	// Email global unik
	var emailAda []int64
	if err := h.DB.Model(&repository.Pengguna{}).Select("id").Where("email = ?", email).Find(&emailAda).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(emailAda) > 0 {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Email sudah terdaftar di sistem."})
		return
	}
	// Grup harus milik toko
	var grupAda []repository.GrupPengguna
	if err := h.DB.Where("id_toko = ? AND nama_grup = ?", tokoId, grup).Find(&grupAda).Error; err != nil {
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
	grupP := grup
	row := repository.Pengguna{
		IDToko: tokoId, NamaPengguna: strings.TrimSpace(in.NamaPengguna),
		Email: email, KataSandi: hash, NamaLengkap: &nl, Grup: grupP,
		TglWktSimpan: tu.NowUTC(), StatusUser: "Aktif",
	}
	if err := h.DB.Create(&row).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Gagal menyimpan pengguna (username mungkin sudah dipakai)."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) PenggunaPatch(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_pengguna", "ubah")
	if !ok {
		return
	}
	tokoId := g.TokoID
	var in inPengguna
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.ID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if pesan := valShort(in.NamaLengkap, "Nama lengkap minimal 3 karakter", 3, 50); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	grup := strings.TrimSpace(in.Grup)
	if grup == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	status := strings.TrimSpace(in.StatusUser)
	if status != "Aktif" && status != "Nonaktif" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.KataSandiBaru != "" && len(in.KataSandiBaru) < 6 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Password minimal 6 karakter"})
		return
	}

	var target []int64
	if err := h.DB.Model(&repository.Pengguna{}).Select("id").
		Where("id = ? AND id_toko = ?", in.ID, tokoId).Find(&target).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(target) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Pengguna tidak ditemukan."})
		return
	}
	// Cegah owner menonaktifkan dirinya sendiri
	if in.ID == g.SessionUserID && status == "Nonaktif" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Tidak bisa menonaktifkan akun sendiri."})
		return
	}

	updates := map[string]any{
		"nama_lengkap": strings.TrimSpace(in.NamaLengkap),
		"grup":         grup,
		"status_user":  status,
		"tgl_wkt_edit": tu.NowUTC(),
	}
	if in.KataSandiBaru != "" {
		hash, err := auth.HashPassword(in.KataSandiBaru)
		if err != nil {
			h.internalError(c, err)
			return
		}
		updates["kata_sandi"] = hash
	}
	if err := h.DB.Model(&repository.Pengguna{}).Where("id = ?", in.ID).Updates(updates).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) PenggunaDelete(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_pengguna", "hapus")
	if !ok {
		return
	}
	tokoId := g.TokoID
	id, _ := strconv.ParseInt(c.Query("id"), 10, 64)
	if id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}

	// Konsep akun induk/anak: induk = pemilik toko (registrant), anak = anggota.
	var tgt []struct {
		ID           int64  `gorm:"column:id"`
		Email        string `gorm:"column:email"`
		NamaPengguna string `gorm:"column:nama_pengguna"`
		Grup         string `gorm:"column:grup"`
	}
	if err := h.DB.Model(&repository.Pengguna{}).Select("id, email, nama_pengguna, grup").
		Where("id = ? AND id_toko = ?", id, tokoId).Find(&tgt).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(tgt) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Pengguna tidak ditemukan."})
		return
	}
	var tokoRow struct {
		EmailOwner string `gorm:"column:email_owner"`
	}
	induk := false
	if err := h.DB.Model(&repository.SaasToko{}).Select("email_owner").
		Where("id = ?", tokoId).First(&tokoRow).Error; err == nil {
		induk = (tokoRow.EmailOwner != "" && tgt[0].Email == tokoRow.EmailOwner)
	}
	if !induk && tgt[0].NamaPengguna == "owner" && tgt[0].Grup == grupBypass {
		induk = true
	}
	// Akun induk TIDAK bisa dihapus oleh akun induk/anak halaman toko —
	// hanya pengelola (platform) yang boleh lewat menu kelola toko.
	if induk {
		c.JSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Akun induk (owner toko) tidak bisa dihapus. Hubungi pengelola platform."})
		return
	}
	// Tidak boleh menghapus akun sendiri dari halaman ini.
	if tgt[0].ID == g.SessionUserID {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Tidak bisa menghapus akun sendiri."})
		return
	}
	if err := h.DB.Where("id = ? AND id_toko = ?", id, tokoId).Delete(&repository.Pengguna{}).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Pengguna masih terhubung data transaksi."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* PATCH /api/pengguna/password — ubah password TERPISAH dari ubah data. */

func (h *Handler) PenggunaPasswordPatch(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_pengguna", "ubah")
	if !ok {
		return
	}
	var in inPengguna
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.ID <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if pesan := valShort(in.KataSandiBaru, "Password minimal 6 karakter", 6, 1<<30); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	if len(in.KataSandiBaru) > 72 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Password maksimal 72 karakter"})
		return
	}
	// Ulangi password wajib sama bila dikirim.
	if in.KonfirmasiKataSandi != "" && in.KonfirmasiKataSandi != in.KataSandiBaru {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Ulangi password tidak sama"})
		return
	}

	var target []int64
	if err := h.DB.Model(&repository.Pengguna{}).Select("id").
		Where("id = ? AND id_toko = ?", in.ID, g.TokoID).Find(&target).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(target) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Pengguna tidak ditemukan."})
		return
	}

	hash, err := auth.HashPassword(in.KataSandiBaru)
	if err != nil {
		h.internalError(c, err)
		return
	}
	updates := map[string]any{
		"kata_sandi":   hash,
		"tgl_wkt_edit": tu.NowUTC(),
	}
	if err := h.DB.Model(&repository.Pengguna{}).Where("id = ?", in.ID).Updates(updates).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- Grup (grup route.ts — guard izin nav_hak_akses/ubah) ---------- */

func (h *Handler) guardUbahGrup(c *gin.Context) (*auth.SessionPayload, bool) {
	p, ok := h.session(c)
	// Paritas Node: guardGrup gagal (termasuk belum login) → 403 pesan sama.
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Tidak punya izin mengelola grup."})
		return nil, false
	}
	boleh := p.Grup == grupBypass
	if !boleh {
		var ok2, err = h.cekIzin(*p.TokoID, p.Grup, "nav_hak_akses", "ubah")
		if err != nil {
			h.internalError(c, err)
			return nil, false
		}
		boleh = ok2
	}
	if !boleh {
		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Tidak punya izin mengelola grup."})
		return nil, false
	}
	return p, true
}

func (h *Handler) GrupGet(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login."})
		return
	}
	var rows []repository.GrupPengguna
	if err := h.DB.Where("id_toko = ?", *p.TokoID).Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": rows})
}

type inGrup struct {
	NamaGrup string `json:"namaGrup"`
}

func valGrup(v string) string {
	s := strings.TrimSpace(v)
	if len(s) < 2 {
		return "Nama grup minimal 2 karakter"
	}
	if len(s) > 50 {
		return zmaxDefault(50)
	}
	for _, r := range s {
		if !((r >= 'a' && r <= 'z') || (r >= 'A' && r <= 'Z') || (r >= '0' && r <= '9') || r == ' ' || r == '-' || r == '_') {
			return "Hanya huruf, angka, spasi, - dan _"
		}
	}
	return ""
}

func (h *Handler) GrupPost(c *gin.Context) {
	p, ok := h.guardUbahGrup(c)
	if !ok {
		return
	}
	tokoId := *p.TokoID
	var in inGrup
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if pesan := valGrup(in.NamaGrup); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	var ada []repository.GrupPengguna
	if err := h.DB.Where("id_toko = ? AND nama_grup = ?", tokoId, strings.TrimSpace(in.NamaGrup)).Find(&ada).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(ada) > 0 {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Nama grup sudah dipakai."})
		return
	}
	row := repository.GrupPengguna{IDToko: tokoId, NamaGrup: strings.TrimSpace(in.NamaGrup)}
	if err := h.DB.Create(&row).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) GrupDelete(c *gin.Context) {
	p, ok := h.guardUbahGrup(c)
	if !ok {
		return
	}
	tokoId := *p.TokoID
	id, _ := strconv.ParseInt(c.Query("id"), 10, 64)
	if id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}
	if err := h.DB.Where("id = ? AND id_toko = ?", id, tokoId).Delete(&repository.GrupPengguna{}).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Grup masih dipakai hak akses/pengguna."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- Hak akses (matriks) ---------- */

func (h *Handler) HakAksesGet(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login"})
		return
	}
	tokoId := *p.TokoID

	var grups []repository.GrupPengguna
	if err := h.DB.Where("id_toko = ?", tokoId).Order("id ASC").Find(&grups).Error; err != nil {
		h.internalError(c, err)
		return
	}

	var menus []repository.SaasMenu
	if err := h.DB.Order("urutan ASC, id ASC").Find(&menus).Error; err != nil {
		h.internalError(c, err)
		return
	}
	menuOut := make([]gin.H, 0, len(menus))
	kodeDiMenu := map[string]bool{}
	for _, m := range menus {
		isParent := m.URL == nil && m.ParentID == nil
		menuOut = append(menuOut, gin.H{
			"id": m.ID, "kode": m.Kode, "label": m.Label,
			"parentId": m.ParentID, "isParent": isParent,
		})
		kodeDiMenu[m.Kode] = true
	}

	// Kode izin khusus (aksi) yang tidak tampil di sidebar
	aksiKhusus := []gin.H{}
	for _, k := range menuCodes {
		if !kodeDiMenu[k] && k != "nav_logout" {
			label := strings.Replace(strings.TrimPrefix(k, "nav_"), "_", " ", -1)
			aksiKhusus = append(aksiKhusus, gin.H{"kode": k, "label": label, "parentId": nil, "isParent": false})
		}
	}

	// grup query param: default grup pertama (pola Node)
	namaGrup := c.Query("grup")
	var grupAktif *repository.GrupPengguna
	for i := range grups {
		if grups[i].NamaGrup == namaGrup {
			grupAktif = &grups[i]
			break
		}
	}
	if grupAktif == nil && len(grups) > 0 {
		grupAktif = &grups[0]
	}

	rows := map[string]gin.H{}
	if grupAktif != nil {
		var izinRows []repository.GrupHakAkses
		if err := h.DB.Where("id_toko = ? AND id_grup = ?", tokoId, grupAktif.ID).Find(&izinRows).Error; err != nil {
			h.internalError(c, err)
			return
		}
		for _, r := range izinRows {
			rows[r.MenuCode] = gin.H{
				"tampil": r.Tampil == "True", "simpan": r.Simpan == "True",
				"ubah": r.Ubah == "True", "hapus": r.Hapus == "True",
			}
		}
	}

	grupSaya := p.Grup
	readonly := grupSaya != grupBypass
	if readonly {
		boleh, err := h.cekIzin(tokoId, grupSaya, "nav_hak_akses", "ubah")
		if err != nil {
			h.internalError(c, err)
			return
		}
		readonly = !boleh
	}
	grupAktifNama := any(nil)
	if grupAktif != nil {
		grupAktifNama = grupAktif.NamaGrup
	}
	grupsOut := make([]gin.H, 0, len(grups))
	for _, g := range grups {
		grupsOut = append(grupsOut, gin.H{"id": g.ID, "namaGrup": g.NamaGrup})
	}
	c.JSON(http.StatusOK, gin.H{
		"ok": true,
		"data": gin.H{
			"grups": grupsOut, "grupAktif": grupAktifNama,
			"menus": menuOut, "aksiKhusus": aksiKhusus, "rows": rows, "readonly": readonly,
		},
	})
}

type inHakAkses struct {
	IDGrup   int64  `json:"idGrup"`
	MenuCode string `json:"menuCode"`
	Field    string `json:"field"`
	Value    bool   `json:"value"`
}

func (h *Handler) HakAksesPut(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login"})
		return
	}
	tokoId := *p.TokoID

	boleh := p.Grup == grupBypass
	if !boleh {
		var b2, err = h.cekIzin(tokoId, p.Grup, "nav_hak_akses", "ubah")
		if err != nil {
			h.internalError(c, err)
			return
		}
		boleh = b2
	}
	if !boleh {
		c.JSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Tidak punya izin mengubah hak akses"})
		return
	}

	var in inHakAkses
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.IDGrup <= 0 || strings.TrimSpace(in.MenuCode) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.Field != "tampil" && in.Field != "simpan" && in.Field != "ubah" && in.Field != "hapus" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	code := strings.TrimSpace(in.MenuCode)

	// Pastikan grup milik toko ini
	var grupAda []struct {
		ID int64 `gorm:"column:id"`
	}
	if err := h.DB.Model(&repository.GrupPengguna{}).Select("id").
		Where("id = ? AND id_toko = ?", in.IDGrup, tokoId).Find(&grupAda).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(grupAda) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Grup tidak ditemukan"})
		return
	}

	var existing []repository.GrupHakAkses
	if err := h.DB.Where("id_grup = ? AND menu_code = ?", in.IDGrup, code).Find(&existing).Error; err != nil {
		h.internalError(c, err)
		return
	}

	val := "False"
	if in.Value {
		val = "True"
	}
	if len(existing) > 0 {
		if err := h.DB.Model(&repository.GrupHakAkses{}).Where("id = ?", existing[0].ID).
			Update(in.Field, val).Error; err != nil {
			h.internalError(c, err)
			return
		}
	} else {
		row := repository.GrupHakAkses{
			IDToko: tokoId, IDGrup: in.IDGrup, MenuCode: code,
			Tampil: boolStr(in.Field == "tampil" && in.Value),
			Simpan:  boolStr(in.Field == "simpan" && in.Value),
			Ubah:    boolStr(in.Field == "ubah" && in.Value),
			Hapus:   boolStr(in.Field == "hapus" && in.Value),
		}
		if err := h.DB.Create(&row).Error; err != nil {
			logErr(err)
			c.JSON(http.StatusInternalServerError, gin.H{"ok": false, "pesan": "Gagal menyimpan izin."})
			return
		}
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- Menu (tabel saas_menu) ---------- */

func (h *Handler) MenuGet(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login"})
		return
	}
	var rows []repository.SaasMenu
	if err := h.DB.Order("urutan ASC, id ASC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": rows})
}

func (h *Handler) guardMenuUbah(c *gin.Context) (*auth.SessionPayload, bool) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login"})
		return nil, false
	}
	boleh, err := h.cekIzin(*p.TokoID, p.Grup, "nav_menu", "ubah")
	if err != nil {
		h.internalError(c, err)
		return nil, false
	}
	if !boleh {
		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Tidak punya izin ubah menu"})
		return nil, false
	}
	return p, true
}

type inMenuPatch struct {
	ID       int64  `json:"id"`
	Label    string `json:"label"`
	Ikon     string `json:"ikon"`
	URL      *string `json:"url"`
	ParentID *int64 `json:"parentId"`
	Aktif    bool   `json:"aktif"`
}

func (h *Handler) MenuPatch(c *gin.Context) {
	if _, ok := h.guardMenuUbah(c); !ok {
		return
	}
	var in inMenuPatch
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	label := strings.TrimSpace(in.Label)
	if label == "" || len(label) > 100 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	ikon := strings.TrimSpace(in.Ikon)
	if ikon == "" || len(ikon) > 60 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.URL != nil && len(strings.TrimSpace(*in.URL)) > 120 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if in.ParentID != nil && *in.ParentID == in.ID {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Menu induk tidak boleh dirinya sendiri."})
		return
	}
	url := strings.TrimSpace(nilStr(in.URL))
	updates := map[string]any{
		"label": label, "ikon": ikon, "url": ptrNilStr(url),
		"parentId": in.ParentID, "aktif": in.Aktif,
	}
	if err := h.DB.Model(&repository.SaasMenu{}).Where("id = ?", in.ID).Updates(updates).Error; err != nil {
		logErr(err)
		c.JSON(http.StatusInternalServerError, gin.H{"ok": false, "pesan": "Gagal menyimpan menu."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

type inUrutan struct {
	Items []struct {
		ID       int64  `json:"id"`
		Urutan   int    `json:"urutan"`
		ParentID *int64 `json:"parentId"`
	} `json:"items"`
}

func (h *Handler) MenuUrutanPost(c *gin.Context) {
	if _, ok := h.guardMenuUbah(c); !ok {
		return
	}
	var in inUrutan
	if err := c.ShouldBindJSON(&in); err != nil || len(in.Items) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	for _, it := range in.Items {
		if it.ID <= 0 || it.Urutan < 0 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
			return
		}
		if err := h.DB.Model(&repository.SaasMenu{}).Where("id = ?", it.ID).
			Updates(map[string]any{"urutan": it.Urutan, "parentId": it.ParentID}).Error; err != nil {
			logErr(err)
			c.JSON(http.StatusInternalServerError, gin.H{"ok": false, "pesan": "Gagal menyimpan urutan."})
			return
		}
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- bantu ---------- */

func boolStr(b bool) string {
	if b {
		return "True"
	}
	return "False"
}

func nilStr(p *string) string {
	if p == nil {
		return ""
	}
	return *p
}

func ptrNilStr(v string) *string {
	if v == "" {
		return nil
	}
	return &v
}

var _ = gorm.ErrRecordNotFound
