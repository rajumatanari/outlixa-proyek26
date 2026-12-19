package handler

import (
	"fmt"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"stronex/backend/internal/repository"
	tu "stronex/backend/internal/timeutil"
)

/* ---------- Validasi ala zod: pesan identik ---------- */

// zmaxDefault: pesan default zod v3 bila .max() tanpa message.
func zmaxDefault(n int) string {
	return fmt.Sprintf("Too big: expected string to have <=%d characters", n)
}

/* ---------- Kategori barang ---------- */

type inKategori struct {
	KategoriBarang   string `json:"kategoriBarang"`
	KdKategoriBarang *int64 `json:"kdKategoriBarang"`
}

func valKategori(v string) string {
	s := strings.TrimSpace(v)
	if s == "" {
		return "Nama kategori wajib diisi"
	}
	if len(s) > 50 {
		return zmaxDefault(50)
	}
	return ""
}

func (h *Handler) KategoriGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	lp := parseListQuery(c, 10, 100)
	kond := "id_toko = ?"
	args := []any{g.TokoID}
	if lp.Q != "" {
		kond += " AND kategori_barang LIKE ?"
		args = append(args, polaLike(lp.Q))
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.Kategori{}).Where(kond, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []repository.Kategori
	qb := h.DB.Where(kond, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := qb.Order("kategori_barang ASC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	keluarList(c, rows, total, lp.Paged)
}

func (h *Handler) KategoriPost(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_kategori_barang", "simpan")
	if !ok {
		return
	}
	var in inKategori
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if pesan := valKategori(in.KategoriBarang); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	row := repository.Kategori{IDToko: g.TokoID, KategoriBarang: strings.TrimSpace(in.KategoriBarang)}
	if err := h.DB.Create(&row).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) KategoriPatch(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_kategori_barang", "ubah")
	if !ok {
		return
	}
	var in inKategori
	if err := c.ShouldBindJSON(&in); err != nil || in.KdKategoriBarang == nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if pesan := valKategori(in.KategoriBarang); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	ada, err := h.kategoriToko(g.TokoID, *in.KdKategoriBarang)
	if err != nil {
		h.internalError(c, err)
		return
	}
	if !ada {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Kategori tidak ditemukan."})
		return
	}
	if err := h.DB.Model(&repository.Kategori{}).
		Where("kd_kategori_barang = ? AND id_toko = ?", *in.KdKategoriBarang, g.TokoID).
		Update("kategori_barang", strings.TrimSpace(in.KategoriBarang)).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) KategoriDelete(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_kategori_barang", "hapus")
	if !ok {
		return
	}
	kd, err := strconv.ParseInt(c.Query("kd"), 10, 64)
	if err != nil || kd == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "kd wajib diisi"})
		return
	}
	hasil := h.DB.Where("kd_kategori_barang = ? AND id_toko = ?", kd, g.TokoID).Delete(&repository.Kategori{})
	if hasil.Error != nil {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Kategori masih dipakai oleh barang, tidak bisa dihapus."})
		return
	}
	if hasil.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Kategori tidak ditemukan."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- Satuan ---------- */

type inSatuan struct {
	NamaSatuan string `json:"namaSatuan"`
	KdSatuan   *int64 `json:"kdSatuan"`
}

func valSatuan(v string) string {
	s := strings.TrimSpace(v)
	if s == "" {
		return "Nama satuan wajib diisi"
	}
	if len(s) > 30 {
		return zmaxDefault(30)
	}
	return ""
}

func (h *Handler) SatuanGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	lp := parseListQuery(c, 10, 100)
	kond := "id_toko = ?"
	args := []any{g.TokoID}
	if lp.Q != "" {
		kond += " AND nama_satuan LIKE ?"
		args = append(args, polaLike(lp.Q))
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.Satuan{}).Where(kond, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []repository.Satuan
	qb := h.DB.Where(kond, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := qb.Order("nama_satuan ASC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	keluarList(c, rows, total, lp.Paged)
}

func (h *Handler) SatuanPost(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_satuan", "simpan")
	if !ok {
		return
	}
	var in inSatuan
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if pesan := valSatuan(in.NamaSatuan); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	row := repository.Satuan{IDToko: g.TokoID, NamaSatuan: strings.TrimSpace(in.NamaSatuan)}
	if err := h.DB.Create(&row).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) SatuanPatch(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_satuan", "ubah")
	if !ok {
		return
	}
	var in inSatuan
	if err := c.ShouldBindJSON(&in); err != nil || in.KdSatuan == nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	if pesan := valSatuan(in.NamaSatuan); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	ada, err := h.satuanToko(g.TokoID, *in.KdSatuan)
	if err != nil {
		h.internalError(c, err)
		return
	}
	if !ada {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Satuan tidak ditemukan."})
		return
	}
	if err := h.DB.Model(&repository.Satuan{}).
		Where("kd_satuan = ? AND id_toko = ?", *in.KdSatuan, g.TokoID).
		Update("nama_satuan", strings.TrimSpace(in.NamaSatuan)).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) SatuanDelete(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_satuan", "hapus")
	if !ok {
		return
	}
	kd, err := strconv.ParseInt(c.Query("kd"), 10, 64)
	if err != nil || kd == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "kd wajib diisi"})
		return
	}
	hasil := h.DB.Where("kd_satuan = ? AND id_toko = ?", kd, g.TokoID).Delete(&repository.Satuan{})
	if hasil.Error != nil {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Satuan masih dipakai oleh barang, tidak bisa dihapus."})
		return
	}
	if hasil.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Satuan tidak ditemukan."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- Supplier ---------- */

type inSupplier struct {
	NamaSuplier   string `json:"namaSuplier"`
	AlamatSuplier string `json:"alamatSuplier"`
	NoTelpHp      string `json:"noTelpHp"`
	ID            *int64 `json:"id"`
}

// valSupplier mengembalikan (pesan,.nama,alamat,telp). pesan "" artinya sah.
func valSupplier(nama, alamat, telp string) (string, string, *string, *string) {
	v := strings.TrimSpace(nama)
	switch {
	case len(v) < 2:
		return "Nama supplier minimal 2 karakter", "", nil, nil
	case len(v) > 150:
		return zmaxDefault(150), "", nil, nil
	}

	namaX := v
	var al *string
	alT := strings.TrimSpace(alamat)
	if alT != "" {
		if len(alT) > 255 {
			return zmaxDefault(255), "", nil, nil
		}
		al = &alT
	}
	var tp *string
	tpT := strings.TrimSpace(telp)
	if tpT != "" {
		if len(tpT) > 14 {
			return "Nomor telepon maksimal 14 digit", "", nil, nil
		}
		if !regexTelpSup(tpT) {
			return "Hanya angka, + dan -", "", nil, nil
		}
		tp = &tpT
	}
	return "", namaX, al, tp
}

func regexTelpSup(v string) bool {
	for _, r := range v {
		if !((r >= '0' && r <= '9') || r == '+' || r == '-') {
			return false
		}
	}
	return true
}

func (h *Handler) SupplierGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	lp := parseListQuery(c, 10, 100)
	kond := "id_toko = ?"
	args := []any{g.TokoID}
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kond += " AND (nama_suplier LIKE ? OR kd_suplier LIKE ? OR alamat_suplier LIKE ?)"
		args = append(args, pola, pola, pola)
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.Supplier{}).Where(kond, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []repository.Supplier
	qb := h.DB.Where(kond, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := qb.Order("id DESC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	keluarList(c, rows, total, lp.Paged)
}

func (h *Handler) SupplierPost(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_supplier", "simpan")
	if !ok {
		return
	}
	var in inSupplier
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	pesan, nama, alamat, telp := valSupplier(in.NamaSuplier, in.AlamatSuplier, in.NoTelpHp)
	if pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	grup := g.Grup
	err := h.DB.Transaction(func(tx *gorm.DB) error {
		kd, err := h.nextKode("sup", g.TokoID, tx)
		if err != nil {
			return err
		}
		row := repository.Supplier{
			IDToko: g.TokoID, KdSuplier: kd, NamaSuplier: nama,
			Alamat: alamat, NoTelpHp: telp,
			TglSimpan: tu.NowUTC(), NamaPengguna: &grup,
		}
		return tx.Create(&row).Error
	})
	if err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) SupplierPatch(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_supplier", "ubah")
	if !ok {
		return
	}
	var in inSupplier
	if err := c.ShouldBindJSON(&in); err != nil || in.ID == nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	pesan, nama, alamat, telp := valSupplier(in.NamaSuplier, in.AlamatSuplier, in.NoTelpHp)
	if pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	var target []int64
	if err := h.DB.Model(&repository.Supplier{}).Select("id").
		Where("id = ? AND id_toko = ?", *in.ID, g.TokoID).Find(&target).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(target) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Supplier tidak ditemukan."})
		return
	}
	updates := map[string]any{
		"nama_suplier":   nama,
		"alamat_suplier": alamat,
		"no_telp_hp":     telp,
		"tgl_wkt_edit":   tu.NowUTC(),
	}
	if err := h.DB.Model(&repository.Supplier{}).
		Where("id = ? AND id_toko = ?", *in.ID, g.TokoID).
		Updates(updates).Error; err != nil {
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

func (h *Handler) SupplierDelete(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_supplier", "hapus")
	if !ok {
		return
	}
	id, err := strconv.ParseInt(c.Query("id"), 10, 64)
	if err != nil || id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}
	hasil := h.DB.Where("id = ? AND id_toko = ?", id, g.TokoID).Delete(&repository.Supplier{})
	if hasil.Error != nil {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Supplier masih dipakai transaksi pembelian."})
		return
	}
	if hasil.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Supplier tidak ditemukan."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- Identitas toko ---------- */

type inIdentitas struct {
	Namatoko         string  `json:"namatoko"`
	Alamattoko       string  `json:"alamattoko"`
	Nomortelptoko    string  `json:"nomortelptoko"`
	Nomorwaowner     string  `json:"nomorwaowner"`
	Alamatemailowner *string `json:"alamatemailowner"`
}

func (h *Handler) IdentitasGet(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login."})
		return
	}
	var rows []repository.Identitas
	if err := h.DB.Where("id_toko = ?", *p.TokoID).Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}
	var data any
	if len(rows) > 0 {
		data = rows[0]
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": data})
}

func (h *Handler) IdentitasPatch(c *gin.Context) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.JSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login."})
		return
	}
	tokoId := *p.TokoID

	// Identitas toko bukan data publik: wajib izin ubah pada menu Identitas.
	izinOK, errIzin := h.cekIzin(tokoId, p.Grup, "nav_identitas", "ubah")
	if errIzin != nil {
		h.internalError(c, errIzin)
		return
	}
	if !izinOK {
		c.JSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Tidak punya izin mengubah identitas toko."})
		return
	}

	var in inIdentitas
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}

	nama := strings.TrimSpace(in.Namatoko)
	switch {
	case len(nama) < 2, len(nama) > 255:
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Nama toko wajib diisi"})
		return
	}
	al := strings.TrimSpace(in.Alamattoko)
	if len(al) > 500 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(500)})
		return
	}
	telp := strings.TrimSpace(in.Nomortelptoko)
	if telp != "" && len(telp) > 20 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(20)})
		return
	}
	if telp != "" && !regexTelpIdentitas(telp) {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Nomor telepon tidak valid"})
		return
	}
	wa := strings.TrimSpace(in.Nomorwaowner)
	if wa != "" && len(wa) > 14 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(14)})
		return
	}
	if wa != "" && !regexAngka(wa) {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Hanya angka"})
		return
	}
	var emailP *string
	if in.Alamatemailowner != nil {
		email := strings.TrimSpace(*in.Alamatemailowner)
		switch strings.ToLower(email) {
		case "", "undefined", "null":
			email = "" // nilai kosong/placeholder dianggap tidak diisi
		}
		if email != "" {
			if !validEmailBasic(email) {
				c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Format email tidak valid"})
				return
			}
			emailP = &email
		}
	}

	nilai := map[string]any{
		"namatoko":         nama,
		"alamattoko":       ptrNilEmpty(al),
		"nomortelptoko":    ptrNilEmpty(telp),
		"nomorwaowner":     ptrNilEmpty(wa),
		"alamatemailowner": emailP,
	}

	// Upsert: toko lama belum tentu punya baris identitas (pola Node).
	var ada []repository.Identitas
	if err := h.DB.Where("id_toko = ?", tokoId).Find(&ada).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(ada) > 0 {
		if err := h.DB.Model(&repository.Identitas{}).Where("id = ? AND id_toko = ?", ada[0].ID, tokoId).Updates(nilai).Error; err != nil {
			h.internalError(c, err)
			return
		}
	} else {
		row := repository.Identitas{IDToko: tokoId, Namatoko: nama, Alamattoko: ptrNilEmpty(al),
			Nomortelptoko: ptrNilEmpty(telp), Nomorwaowner: ptrNilEmpty(wa), Alamatemailowner: emailP}
		if err := h.DB.Create(&row).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- bantu ---------- */

func regexTelpIdentitas(v string) bool {
	for _, r := range v {
		if !((r >= '0' && r <= '9') || r == '+' || r == '-' || r == '(' || r == ')' || r == ' ') {
			return false
		}
	}
	return true
}

func regexAngka(v string) bool {
	for _, r := range v {
		if r < '0' || r > '9' {
			return false
		}
	}
	return true
}

// validEmailBasic: cek "@" tunggal + domain non-kosong (cukup utk kelas pesan Node).
func validEmailBasic(v string) bool {
	i := strings.Index(v, "@")
	return i > 0 && i < len(v)-1 && !strings.Contains(v[i+1:], "@")
}

func ptrNilEmpty(v string) *string {
	if v == "" {
		return nil
	}
	return &v
}

// tokoCtx: toko id dari session — dipakai setelah guardAksi sukses.
func (h *Handler) tokoCtx(c *gin.Context) int64 {
	p, _ := h.session(c)
	if p != nil && p.TokoID != nil {
		return *p.TokoID
	}
	return 0
}

func (h *Handler) satuanToko(tokoId, kd int64) (bool, error) {
	var n int64
	err := h.DB.Model(&repository.Satuan{}).
		Where("kd_satuan = ? AND id_toko = ?", kd, tokoId).Count(&n).Error
	return n > 0, err
}

func (h *Handler) kategoriToko(tokoId, kd int64) (bool, error) {
	var n int64
	err := h.DB.Model(&repository.Kategori{}).
		Where("kd_kategori_barang = ? AND id_toko = ?", kd, tokoId).Count(&n).Error
	return n > 0, err
}
