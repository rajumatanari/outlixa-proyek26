package handler

import (
	"math"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"stronex/backend/internal/auth"
	"stronex/backend/internal/repository"
	tu "stronex/backend/internal/timeutil"
)

/* ---------- Sesi gin helpers ---------- */

func (h *Handler) sess(c *gin.Context) (*auth.SessionPayload, bool) {
	return h.session(c)
}

/* ---------- Izin grup (port lib/menu.ts) ---------- */

type Izin struct {
	Tampil bool
	Simpan bool
	Ubah   bool
	Hapus  bool
}

const grupBypass = "Developer"

// loadIzinGrup: peta menuCode → izin; Developer = semua menu izin penuh.
func (h *Handler) loadIzinGrup(tokoId int64, namaGrup string, out map[string]Izin) error {
	if namaGrup == grupBypass {
		var menus []struct {
			Kode string `gorm:"column:kode"`
		}
		if err := h.DB.Model(&repository.SaasMenu{}).
			Select("kode").Find(&menus).Error; err != nil {
			return err
		}
		for _, m := range menus {
			if m.Kode == "nav_pengguna" {
				continue
			}
			out[m.Kode] = Izin{true, true, true, true}
		}
		return nil
	}

	grup := repository.GrupPengguna{}
	err := h.DB.Where("id_toko = ? AND nama_grup = ?", tokoId, namaGrup).First(&grup).Error
	if err == gorm.ErrRecordNotFound {
		return nil
	}
	if err != nil {
		return err
	}
	var rows []repository.GrupHakAkses
	if err := h.DB.Where("id_grup = ?", grup.ID).Find(&rows).Error; err != nil {
		return err
	}
	for _, r := range rows {
		out[r.MenuCode] = Izin{
			Tampil: r.Tampil == "True",
			Simpan: r.Simpan == "True",
			Ubah:   r.Ubah == "True",
			Hapus:  r.Hapus == "True",
		}
	}
	return nil
}

// cekIzin: Developer otomatis boleh.
func (h *Handler) cekIzin(tokoId int64, namaGrup, menuCode, aksi string) (bool, error) {
	if namaGrup == grupBypass {
		return true, nil
	}
	m := map[string]Izin{}
	if err := h.loadIzinGrup(tokoId, namaGrup, m); err != nil {
		return false, err
	}
	iz, ok := m[menuCode]
	if !ok {
		return false, nil
	}
	switch aksi {
	case "tampil":
		return iz.Tampil, nil
	case "simpan":
		return iz.Simpan, nil
	case "ubah":
		return iz.Ubah, nil
	case "hapus":
		return iz.Hapus, nil
	}
	return false, nil
}

/* ---------- Langganan (port lib/tenant.ts cekLangganan) ---------- */

type InfoLangganan struct {
	Status      string  `json:"status"`
	NamaPaket   *string `json:"namaPaket"`
	TglBerakhir *string `json:"tglBerakhir"`
	SisaHari    *int    `json:"sisaHari"`
	Pesan       *string `json:"pesan"`
}

// checkLangganan hitung status langganan efektif toko (plan.md §6).
func (h *Handler) checkLangganan(tokoId int64) (InfoLangganan, error) {
	toko := repository.TokoFull{}
	err := h.DB.Where("id = ?", tokoId).First(&toko).Error
	if err == gorm.ErrRecordNotFound {
		return InfoLangganan{Status: "LOCKED", Pesan: s("Data toko tidak ditemukan.")}, nil
	}
	if err != nil {
		return InfoLangganan{}, err
	}
	if toko.Status == "SUSPENDED" {
		return InfoLangganan{Status: "SUSPENDED", Pesan: s("Akun toko ditangguhkan. Hubungi Stronex.")}, nil
	}

	type lrow struct {
		Info      repository.SaasLangganan `gorm:"embedded"`
		NamaPaket string                   `gorm:"column:nama_paket"`
	}
	var terakhir []lrow
	err = h.DB.
		Table("saas_langganan").
		Select("saas_langganan.id, saas_langganan.id_toko, saas_langganan.id_paket, saas_langganan.tgl_mulai, saas_langganan.tgl_berakhir, saas_langganan.status, saas_paket.nama_paket").
		Joins("INNER JOIN saas_paket ON saas_paket.id = saas_langganan.id_paket").
		Where("saas_langganan.id_toko = ?", tokoId).
		Order("saas_langganan.tgl_berakhir DESC").
		Limit(1).
		Find(&terakhir).Error
	if err != nil {
		return InfoLangganan{}, err
	}
	if len(terakhir) == 0 {
		return InfoLangganan{Status: "LOCKED", Pesan: s("Belum ada langganan aktif.")}, nil
	}
	l := terakhir[0]

	now := time.Now()
	bisa, err := tu.ParseUTCDayStart(string(l.Info.TglBerakhir)) // moment.tz(tgl, TZ).startOf("day")
	if err != nil {
		return InfoLangganan{}, err
	}
	hariIni := tu.StartOfWibDay(now)
	sisaHari := int64(math.Round(bisa.Sub(hariIni).Hours() / 24))
	s := int(sisaHari)
	nama := l.NamaPaket
	tgl := string(l.Info.TglBerakhir)

	if s >= 0 {
		var pesan *string
		if s <= 3 {
			pesan = s2("Langganan tersisa " + strconv.Itoa(s) + " hari — segera perpanjang di menu Billing.")
		}
		return InfoLangganan{Status: "OK", NamaPaket: &nama, TglBerakhir: &tgl, SisaHari: &s, Pesan: pesan}, nil
	}

	lewat := -s
	if lewat <= 7 {
		pesan := "Masa berlaku habis " + strconv.Itoa(lewat) + " hari lalu. Transaksi dikunci — segera lakukan pembayaran."
		return InfoLangganan{Status: "READ_ONLY", NamaPaket: &nama, TglBerakhir: &tgl, SisaHari: &s, Pesan: &pesan}, nil
	}
	pesan := "Langganan kedaluwarsa. Silakan perpanjang untuk melanjutkan."
	return InfoLangganan{Status: "LOCKED", NamaPaket: &nama, TglBerakhir: &tgl, SisaHari: &s, Pesan: &pesan}, nil
}

/* ---------- Guard seragam (port lib/api-guard.ts) ---------- */

type GuardHasil struct {
	TokoID        int64
	Grup          string
	NamaPengguna  string
	SessionUserID int64
	OK            bool
}

var przBelumLoginToko = gin.H{"ok": false, "pesan": "Belum login atau bukan konteks toko."}

// guardLangganan: nil response artinya lolos.
func (h *Handler) guardLangganan(c *gin.Context, tokoId int64, menuCode string) bool {
	lang, err := h.checkLangganan(tokoId)
	if err != nil {
		h.internalError(c, err)
		return false
	}
	if (lang.Status == "SUSPENDED" || lang.Status == "LOCKED") && menuCode != "nav_billing" {
		pesan := "Akun toko terkunci. Silakan perpanjang langganan di menu Billing."
		if lang.Pesan != nil && *lang.Pesan != "" {
			pesan = *lang.Pesan
		}
		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"ok": false, "pesan": pesan, "statusLangganan": lang.Status})
		return false
	}
	if lang.Status == "READ_ONLY" && menuCode != "nav_billing" {
		pesan := "Masa langganan habis — mode lihat saja. Perpanjang di menu Billing untuk melanjutkan transaksi."
		if lang.Pesan != nil && *lang.Pesan != "" {
			pesan = *lang.Pesan
		}
		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"ok": false, "pesan": pesan, "statusLangganan": "READ_ONLY"})
		return false
	}
	return true
}

// guardBaca: wajib login tenant toko (ringan, tanpa izin/langganan).
func (h *Handler) guardBaca(c *gin.Context) (GuardHasil, bool) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"ok": false, "pesan": "Belum login."})
		return GuardHasil{}, false
	}
	return GuardHasil{TokoID: *p.TokoID, Grup: p.Grup, NamaPengguna: p.NamaPengguna, OK: true}, true
}

// guardAksi: tenant + langganan + izin aksi (simpan/ubah/hapus).
func (h *Handler) guardAksi(c *gin.Context, menuCode, aksi string) (GuardHasil, bool) {
	p, ok := h.session(c)
	if !ok || p.Role != "TOKO" || p.TokoID == nil {
		c.AbortWithStatusJSON(http.StatusUnauthorized, przBelumLoginToko)
		return GuardHasil{}, false
	}
	tokoId := *p.TokoID
	if !h.guardLangganan(c, tokoId, menuCode) {
		return GuardHasil{}, false
	}
	boleh, err := h.cekIzin(tokoId, p.Grup, menuCode, aksi)
	if err != nil {
		h.internalError(c, err)
		return GuardHasil{}, false
	}
	if !boleh {
		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Tidak punya izin " + aksi + " pada modul ini."})
		return GuardHasil{}, false
	}
	return GuardHasil{TokoID: tokoId, Grup: p.Grup, NamaPengguna: p.NamaPengguna, SessionUserID: p.UserID, OK: true}, true
}

// guardPlatform (role PLATFORM saja).
func (h *Handler) guardPlatform(c *gin.Context) (*auth.SessionPayload, bool) {
	p, ok := h.session(c)
	if !ok || p.Role != "PLATFORM" {
		c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Akses platform ditolak."})
		return nil, false
	}
	return p, true
}

/* ---------- bantu kecil ---------- */

func s(v string) *string  { return &v }
func s2(v string) *string { v2 := v; return &v2 }
