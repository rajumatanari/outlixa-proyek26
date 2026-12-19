package handler

import (
	"mime/multipart"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"stronex/backend/internal/repository"
	tu "stronex/backend/internal/timeutil"
)

func fotoUrl(ptr *string) any {
	if ptr == nil || *ptr == "" {
		return nil
	}
	return "/api/file/" + *ptr
}

/* ---------- GET /api/barang — join nama barang + harga aktif ---------- */

func (h *Handler) BarangGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	type rowJoin struct {
		ID         int64   `gorm:"column:id"`
		KdBarang   string  `gorm:"column:kdBarang"`
		NamaBarang string  `gorm:"column:namaBarang"`
		Deskripsi  *string `gorm:"column:deskripsiBarang"`
		FotoBarang *string `gorm:"column:fotoBarang"`
		Stok       int     `gorm:"column:stok"`
		Satuan     *string `gorm:"column:satuan"`
		Kategori   *string `gorm:"column:kategori"`
		HargaJual  *string `gorm:"column:hargaJual"`
		Potongan   *int    `gorm:"column:potongan"`
		HargaModal *string `gorm:"column:hargaModal"`
	}
	lp := parseListQuery(c, 10, 100)
	kond := "stronex_barang.id_toko = ?"
	args := []any{g.TokoID}
	if lp.Q != "" {
		pola := polaLike(lp.Q)
		kond += " AND (stronex_barang.nama_barang LIKE ? OR stronex_barang.kd_barang LIKE ? OR stronex_barang.deskripsi_barang LIKE ?)"
		args = append(args, pola, pola, pola)
	}
	var total int64
	if lp.Paged {
		if err := h.DB.Model(&repository.Barang{}).Where(kond, args...).Count(&total).Error; err != nil {
			h.internalError(c, err)
			return
		}
	}
	var rows []rowJoin
	qb := h.DB.Table("stronex_barang").
		Select("stronex_barang.id AS id, stronex_barang.kd_barang AS kdBarang, stronex_barang.nama_barang AS namaBarang, "+
			"stronex_barang.deskripsi_barang AS deskripsiBarang, stronex_barang.foto_barang AS fotoBarang, stronex_barang.stok AS stok, "+
			"stronex_satuan.nama_satuan AS satuan, stronex_kategori_barang.kategori_barang AS kategori, "+
			"stronex_harga.harga_barang AS hargaJual, stronex_harga.potongan AS potongan, stronex_harga.harga_modal AS hargaModal").
		Joins("LEFT JOIN stronex_satuan ON stronex_barang.kd_satuan = stronex_satuan.kd_satuan AND stronex_satuan.id_toko = stronex_barang.id_toko").
		Joins("LEFT JOIN stronex_kategori_barang ON stronex_barang.kd_kategori_barang = stronex_kategori_barang.kd_kategori_barang AND stronex_kategori_barang.id_toko = stronex_barang.id_toko").
		Joins("LEFT JOIN stronex_harga ON stronex_harga.id_barang = stronex_barang.id AND stronex_harga.id_toko = ?", g.TokoID).
		Where(kond, args...)
	if lp.Paged {
		qb = qb.Limit(lp.Limit).Offset(lp.Off)
	}
	if err := qb.Order("stronex_barang.id DESC").Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}

	out := make([]gin.H, 0, len(rows))
	for _, r := range rows {
		out = append(out, gin.H{
			"id": r.ID, "kdBarang": r.KdBarang, "namaBarang": r.NamaBarang,
			"deskripsiBarang": r.Deskripsi, "fotoBarang": r.FotoBarang,
			"stok": r.Stok, "satuan": r.Satuan, "kategori": r.Kategori,
			"hargaJual": r.HargaJual, "potongan": r.Potongan, "hargaModal": r.HargaModal,
			"fotoUrl": fotoUrl(r.FotoBarang),
		})
	}
	keluarList(c, out, total, lp.Paged)
}

/* ---------- POST /api/barang (multipart: kdBarang, namaBarang, deskripsiBarang, kdSatuan, kdKategoriBarang, foto) ---------- */

func (h *Handler) BarangPost(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_barang", "simpan")
	if !ok {
		return
	}
	tokoId := g.TokoID
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, h.Cfg.MaxUploadSize+(1<<20))
	fd, err := c.MultipartForm()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	q := func(k string) string { return strings.TrimSpace(h.formStr(fd, k)) }

	// Kode barang diisi manual oleh pengguna (ketik/scan barcode/QR) — bukan auto-generate.
	kdBarang := q("kdBarang")
	if kdBarang == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Kode barang wajib diisi (ketik/scan dari barcode/QR)."})
		return
	}
	if len(kdBarang) > 25 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(25)})
		return
	}
	var duplikat int64
	if err := h.DB.Model(&repository.Barang{}).
		Where("id_toko = ? AND kd_barang = ?", tokoId, kdBarang).
		Count(&duplikat).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if duplikat > 0 {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Kode barang sudah dipakai di toko ini."})
		return
	}

	nama := q("namaBarang")
	if pesan := valBarangNama(nama); pesan != "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": pesan})
		return
	}
	desk := q("deskripsiBarang")
	if len(desk) > 255 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(255)})
		return
	}
	kdSatuanStr := q("kdSatuan")
	if kdSatuanStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Satuan wajib dipilih"})
		return
	}
	kdSatuan64, err := strconv.ParseInt(kdSatuanStr, 10, 64)
	if err != nil || kdSatuan64 <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Satuan tidak ditemukan."})
		return
	}
	adaSatuan, err := h.satuanToko(tokoId, kdSatuan64)
	if err != nil {
		h.internalError(c, err)
		return
	}
	if !adaSatuan {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Satuan tidak ditemukan."})
		return
	}
	kdKatStr := q("kdKategoriBarang")
	kdKat := 0
	if kdKatStr != "" {
		kdKat64, err := strconv.ParseInt(kdKatStr, 10, 64)
		if err != nil || kdKat64 <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Kategori tidak ditemukan."})
			return
		}
		adaKat, err := h.kategoriToko(tokoId, kdKat64)
		if err != nil {
			h.internalError(c, err)
			return
		}
		if !adaKat {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Kategori tidak ditemukan."})
			return
		}
		kdKat = int(kdKat64)
	}
	kdSatuan := int(kdSatuan64)

	// Harga jual diatur di menu Setting Harga; harga modal diperbarui dari
	// pembelian supplier. Barang baru selalu mulai dari 0.
	hargaJual := "0"
	hargaModal := "0"

	foto := h.formFile(fd, "foto")
	deskripsi := &desk
	if desk == "" {
		deskripsi = nil
	}
	grup := g.Grup
	now := tu.NowUTC()

	var fotoTersimpan string
	err = h.DB.Transaction(func(tx *gorm.DB) error {
		kode := kdBarang

		var fotoPtr *string
		if foto != nil && foto.Size > 0 {
			fotoPath, err := h.simpanFileUpload("barang", foto, itoa64(tokoId)+"-"+kode)
			if err != nil {
				return err
			}
			if fotoPath == "" { // ekstensi/MIME tidak diizinkan atau terlalu besar
				return errBarangTidak("Foto harus jpg/png/webp/pdf dan maksimal 3 MB.")
			}
			fotoTersimpan = fotoPath
			fotoPtr = &fotoPath
		}

		baru := repository.Barang{
			IDToko: tokoId, KdBarang: kode, NamaBarang: nama,
			TglWktSimpan: now, TglWktUbah: now,
			FotoBarang: fotoPtr, Deskripsi: deskripsi,
			NamaPengguna: &grup, Stok: 0,
			KdSatuan: &kdSatuan, JenisTrans: "JADI", KdKategori: &kdKat,
		}
		if err := tx.Create(&baru).Error; err != nil {
			return err
		}

		// Harga awal agar modul setting-harga & transaksi langsung jalan (pola Node);
		// nilai dari form barang (form sends hargaBarang/hargaModal bila diisi user).
		hargaRow := repository.Harga{IDToko: tokoId, IDBarang: baru.ID, HargaBarang: hargaJual, Potongan: 0, HargaModal: hargaModal}
		return tx.Create(&hargaRow).Error
	})
	if err != nil {
		if fotoTersimpan != "" {
			h.hapusFileUpload(fotoTersimpan)
		}
		if m, ok := err.(errBarang); ok {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": m.msg})
			return
		}
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- PATCH /api/barang (multipart) ---------- */

func (h *Handler) BarangPatch(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_barang", "ubah")
	if !ok {
		return
	}
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, h.Cfg.MaxUploadSize+(1<<20))
	fd, err := c.MultipartForm()
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Data tidak valid"})
		return
	}
	id, _ := strconv.ParseInt(h.formStr(fd, "id"), 10, 64)
	if id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}

	// Pastikan barang milik toko ini
	var milik []int64
	if err := h.DB.Model(&repository.Barang{}).Select("id").
		Where("id = ? AND id_toko = ?", id, g.TokoID).Find(&milik).Error; err != nil {
		h.internalError(c, err)
		return
	}
	if len(milik) == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Barang tidak ditemukan."})
		return
	}

	nama := strings.TrimSpace(h.formStr(fd, "namaBarang"))
	if nama == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Nama barang wajib diisi."})
		return
	}
	desk := h.formStr(fd, "deskripsiBarang")
	kdSatuanStr := strings.TrimSpace(h.formStr(fd, "kdSatuan"))
	if kdSatuanStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Satuan wajib dipilih"})
		return
	}
	kdSatuan64, err := strconv.ParseInt(kdSatuanStr, 10, 64)
	if err != nil || kdSatuan64 <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Satuan tidak ditemukan."})
		return
	}
	adaSatuan, err := h.satuanToko(g.TokoID, kdSatuan64)
	if err != nil {
		h.internalError(c, err)
		return
	}
	if !adaSatuan {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Satuan tidak ditemukan."})
		return
	}
	kdSatuan := int(kdSatuan64)
	kdKat := 0
	if kdKatStr := strings.TrimSpace(h.formStr(fd, "kdKategoriBarang")); kdKatStr != "" {
		kdKat64, err := strconv.ParseInt(kdKatStr, 10, 64)
		if err != nil || kdKat64 <= 0 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Kategori tidak ditemukan."})
			return
		}
		adaKat, err := h.kategoriToko(g.TokoID, kdKat64)
		if err != nil {
			h.internalError(c, err)
			return
		}
		if !adaKat {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Kategori tidak ditemukan."})
			return
		}
		kdKat = int(kdKat64)
	}

	updates := map[string]any{
		"nama_barang":        nama,
		"deskripsi_barang":   ptrNilEmpty(desk),
		"kd_satuan":          kdSatuan,
		"kd_kategori_barang": kdKat,
		"tgl_wkt_ubah":       tu.NowUTC(),
	}

	// Kode barang dapat diubah manual (hanya bila dikirim di form).
	kdB := strings.TrimSpace(h.formStr(fd, "kdBarang"))
	if kdB != "" {
		if len(kdB) > 25 {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": zmaxDefault(25)})
			return
		}
		var duplikat int64
		if err := h.DB.Model(&repository.Barang{}).
			Where("id_toko = ? AND kd_barang = ? AND id <> ?", g.TokoID, kdB, id).
			Count(&duplikat).Error; err != nil {
			h.internalError(c, err)
			return
		}
		if duplikat > 0 {
			c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Kode barang sudah dipakai di toko ini."})
			return
		}
		updates["kd_barang"] = kdB
	}

	foto := h.formFile(fd, "foto")
	fotoBaru := ""
	if foto != nil && foto.Size > 0 {
		kode := h.formStr(fd, "kdBarang")
		basis := kode
		if basis == "" {
			basis = strconv.FormatInt(id, 10)
		}
		fotoPath, err := h.simpanFileUpload("barang", foto, itoa64(g.TokoID)+"-"+basis)
		if err != nil {
			h.internalError(c, err)
			return
		}
		if fotoPath == "" {
			c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "Foto harus jpg/png/webp/pdf dan maksimal 3 MB."})
			return
		}
		fotoBaru = fotoPath
		updates["foto_barang"] = fotoPath
	}

	if err := h.DB.Model(&repository.Barang{}).Where("id = ? AND id_toko = ?", id, g.TokoID).Updates(updates).Error; err != nil {
		if fotoBaru != "" {
			h.hapusFileUpload(fotoBaru)
		}
		h.internalError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- DELETE /api/barang?id= ---------- */

func (h *Handler) BarangDelete(c *gin.Context) {
	g, ok := h.guardAksi(c, "nav_barang", "hapus")
	if !ok {
		return
	}
	id, err := strconv.ParseInt(c.Query("id"), 10, 64)
	if err != nil || id == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"ok": false, "pesan": "id wajib diisi"})
		return
	}
	hasil := h.DB.Where("id = ? AND id_toko = ?", id, g.TokoID).Delete(&repository.Barang{})
	if hasil.Error != nil {
		c.JSON(http.StatusConflict, gin.H{"ok": false, "pesan": "Barang sudah dipakai dalam transaksi, tidak bisa dihapus."})
		return
	}
	if hasil.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"ok": false, "pesan": "Barang tidak ditemukan."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true})
}

/* ---------- GET /api/kasir/barang — grid kasir ---------- */

func (h *Handler) KasirBarangGet(c *gin.Context) {
	g, ok := h.guardBaca(c)
	if !ok {
		return
	}
	type rowJoin struct {
		ID         int64   `gorm:"column:id"`
		KdBarang   string  `gorm:"column:kdBarang"`
		NamaBarang string  `gorm:"column:namaBarang"`
		FotoBarang *string `gorm:"column:fotoBarang"`
		Stok       int     `gorm:"column:stok"`
		Satuan     *string `gorm:"column:satuan"`
		Kategori   *string `gorm:"column:kategori"`
		HargaJual  *string `gorm:"column:hargaJual"`
		Potongan   *int    `gorm:"column:potongan"`
	}
	var rows []rowJoin
	if err := h.DB.Table("stronex_barang").
		Select("stronex_barang.id AS id, stronex_barang.kd_barang AS kdBarang, stronex_barang.nama_barang AS namaBarang, "+
			"stronex_barang.foto_barang AS fotoBarang, stronex_barang.stok AS stok, "+
			"stronex_satuan.nama_satuan AS satuan, stronex_kategori_barang.kategori_barang AS kategori, "+
			"stronex_harga.harga_barang AS hargaJual, stronex_harga.potongan AS potongan").
		Joins("LEFT JOIN stronex_satuan ON stronex_barang.kd_satuan = stronex_satuan.kd_satuan AND stronex_satuan.id_toko = stronex_barang.id_toko").
		Joins("LEFT JOIN stronex_kategori_barang ON stronex_barang.kd_kategori_barang = stronex_kategori_barang.kd_kategori_barang AND stronex_kategori_barang.id_toko = stronex_barang.id_toko").
		Joins("LEFT JOIN stronex_harga ON stronex_harga.id_barang = stronex_barang.id AND stronex_harga.id_toko = ?", g.TokoID).
		Where("stronex_barang.id_toko = ?", g.TokoID).
		Order("stronex_barang.nama_barang ASC").
		Find(&rows).Error; err != nil {
		h.internalError(c, err)
		return
	}

	out := make([]gin.H, 0, len(rows))
	for _, r := range rows {
		out = append(out, gin.H{
			"id": r.ID, "kdBarang": r.KdBarang, "namaBarang": r.NamaBarang,
			"fotoBarang": r.FotoBarang, "stok": r.Stok, "satuan": r.Satuan,
			"kategori": r.Kategori, "hargaJual": r.HargaJual, "potongan": r.Potongan,
			"fotoUrl": fotoUrl(r.FotoBarang),
		})
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "data": out})
}

/* ---------- bantu ---------- */

func valBarangNama(v string) string {
	if len(v) < 2 {
		return "Nama barang minimal 2 karakter"
	}
	if len(v) > 150 {
		return zmaxDefault(150)
	}
	return ""
}

// formStr: ambil nilai string pertama dari multipart form.
func (h *Handler) formStr(fd *multipart.Form, k string) string {
	if fd == nil || fd.Value == nil {
		return ""
	}
	v, ok := fd.Value[k]
	if !ok || len(v) == 0 {
		return ""
	}
	return v[0]
}

// formFile: file pertama dari multipart form.
func (h *Handler) formFile(fd *multipart.Form, k string) *multipart.FileHeader {
	if fd == nil || fd.File == nil {
		return nil
	}
	arr, ok := fd.File[k]
	if !ok || len(arr) == 0 {
		return nil
	}
	return arr[0]
}

func itoa64(n int64) string { return strconv.FormatInt(n, 10) }
