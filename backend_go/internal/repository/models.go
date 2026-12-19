// Package repository: model GORM — peta kolom website/src/drizzle/schema.ts.
// DECIMAL dipakai sebagai string (paritas mysql2/drizzle: string "4000.00").
// DATETIME memakai timeutil.DT (UTC stor, ISO JSON); DATE string biasa.
package repository

import (
	"encoding/json"

	"stronex/backend/internal/timeutil"
)

// Toko: subset saas_toko (login).
type Toko struct {
	ID       int64  `gorm:"column:id;primaryKey"`
	Slug     string `gorm:"column:slug"`
	NamaToko string `gorm:"column:nama_toko"`
}

func (Toko) TableName() string { return "saas_toko" }

// TokoFull: subset saas_toko (untuk cekLangganan).
type TokoFull struct {
	ID     int64  `gorm:"column:id;primaryKey"`
	Status string `gorm:"column:status"`
}

func (TokoFull) TableName() string { return "saas_toko" }

/* ---------- Layer SaaS ---------- */

type SaasPaket struct {
	ID           int64           `gorm:"column:id;primaryKey" json:"id"`
	KodePaket    string          `gorm:"column:kode_paket" json:"kodePaket"`
	NamaPaket    string          `gorm:"column:nama_paket" json:"namaPaket"`
	HargaBulanan string          `gorm:"column:harga_bulanan;type:decimal(12,2)" json:"hargaBulanan"`
	MaxUser      int             `gorm:"column:max_user" json:"maxUser"`
	MaxBarang    int             `gorm:"column:max_barang" json:"maxBarang"`
	Fitur        json.RawMessage `gorm:"column:fitur" json:"fitur"`
	IsActive     bool            `gorm:"column:is_active" json:"isActive"`
	Urutan       int             `gorm:"column:urutan" json:"urutan"`
}

func (SaasPaket) TableName() string { return "saas_paket" }

type SaasToko struct {
	ID          int64       `gorm:"column:id;primaryKey" json:"id"`
	Slug        string      `gorm:"column:slug" json:"slug"`
	NamaToko    string      `gorm:"column:nama_toko" json:"namaToko"`
	EmailOwner  string      `gorm:"column:email_owner" json:"emailOwner"`
	Telepon     *string     `gorm:"column:telepon" json:"telepon"`
	Alamat      *string     `gorm:"column:alamat" json:"alamat"`
	Status      string      `gorm:"column:status" json:"status"`
	TrialSampai timeutil.DT `gorm:"column:trial_sampai" json:"trialSampai"`
	DibuatPada  timeutil.DT `gorm:"column:dibuat_pada" json:"dibuatPada"`
}

func (SaasToko) TableName() string { return "saas_toko" }

type SaasLangganan struct {
	ID          int64         `gorm:"column:id;primaryKey" json:"id"`
	IDToko      int64         `gorm:"column:id_toko" json:"idToko"`
	IDPaket     int64         `gorm:"column:id_paket" json:"idPaket"`
	TglMulai    timeutil.DATE `gorm:"column:tgl_mulai" json:"tglMulai"`
	TglBerakhir timeutil.DATE `gorm:"column:tgl_berakhir" json:"tglBerakhir"`
	Status      string        `gorm:"column:status" json:"status"`
}

func (SaasLangganan) TableName() string { return "saas_langganan" }

type SaasInvoice struct {
	ID               int64         `gorm:"column:id;primaryKey" json:"id"`
	NomorInvoice     string        `gorm:"column:nomor_invoice" json:"nomorInvoice"`
	IDToko           int64         `gorm:"column:id_toko" json:"idToko"`
	IDLangganan      *int64        `gorm:"column:id_langganan" json:"idLangganan"`
	Periode          string        `gorm:"column:periode" json:"periode"`
	Jumlah           string        `gorm:"column:jumlah;type:decimal(12,2)" json:"jumlah"`
	Total            string        `gorm:"column:total;type:decimal(12,2)" json:"total"`
	Status           string        `gorm:"column:status" json:"status"`
	JatuhTempo       timeutil.DATE `gorm:"column:jatuh_tempo" json:"jatuhTempo"`
	MetodeBayar      *string       `gorm:"column:metode_pembayaran" json:"metodePembayaran"`
	BuktiBayaran     *string       `gorm:"column:bukti_bayaran" json:"buktiBayaran"`
	DiverifikasiOleh *int64        `gorm:"column:diverifikasi_oleh" json:"diverifikasiOleh"`
	VerifiedAt       timeutil.DT   `gorm:"column:verified_at" json:"verifiedAt"`
	Catatan          *string       `gorm:"column:catatan" json:"catatan"`
	DibuatPada       timeutil.DT   `gorm:"column:dibuat_pada" json:"dibuatPada"`
}

func (SaasInvoice) TableName() string { return "saas_invoice" }

type SaasRekening struct {
	ID         int64  `gorm:"column:id;primaryKey" json:"id"`
	NamaBank   string `gorm:"column:nama_bank" json:"namaBank"`
	NoRekening string `gorm:"column:no_rekening" json:"noRekening"`
	AtasNama   string `gorm:"column:atas_nama" json:"atasNama"`
	IsActive   bool   `gorm:"column:is_active" json:"isActive"`
}

func (SaasRekening) TableName() string { return "saas_rekening" }

// AdminPlatform: akun superadmin (login).
type AdminPlatform struct {
	ID            int64       `gorm:"column:id;primaryKey"`
	Nama          string      `gorm:"column:nama"`
	Email         string      `gorm:"column:email"`
	KataSandi     string      `gorm:"column:kata_sandi"`
	StatusAktif   bool        `gorm:"column:status_aktif"`
	DibuatPada    timeutil.DT `gorm:"column:dibuat_pada"`
	TerakhirLogin timeutil.DT `gorm:"column:terakhir_login" json:"terakhirLogin"`
	IPLogin       *string     `gorm:"column:ip_login" json:"ipLogin"`
	NegaraLogin   *string     `gorm:"column:negara_login" json:"negaraLogin"`
	ISPLogin      *string     `gorm:"column:isp_login" json:"ispLogin"`
	DeviceLogin   *string     `gorm:"column:device_login" json:"deviceLogin"`
}

func (AdminPlatform) TableName() string { return "saas_admin_platform" }

type SaasLogAktivitas struct {
	ID        int64           `gorm:"column:id;primaryKey" json:"id"`
	IDToko    *int64          `gorm:"column:id_toko" json:"idToko"`
	Actor     string          `gorm:"column:actor" json:"actor"`
	Aksi      string          `gorm:"column:aksi" json:"aksi"`
	Detail    json.RawMessage `gorm:"column:detail" json:"detail"`
	CreatedAt timeutil.DT     `gorm:"column:created_at" json:"createdAt"`
}

func (SaasLogAktivitas) TableName() string { return "saas_log_aktivitas" }

type SaasMenu struct {
	ID       int64   `gorm:"column:id;primaryKey" json:"id"`
	Kode     string  `gorm:"column:kode" json:"kode"`
	Label    string  `gorm:"column:label" json:"label"`
	Ikon     string  `gorm:"column:ikon" json:"ikon"`
	URL      *string `gorm:"column:url" json:"url"`
	ParentID *int64  `gorm:"column:parent_id" json:"parentId"`
	Urutan   int     `gorm:"column:urutan" json:"urutan"`
	Aktif    bool    `gorm:"column:aktif" json:"aktif"`
}

func (SaasMenu) TableName() string { return "saas_menu" }

/* ---------- Layer POS ---------- */

type Pengguna struct {
	ID            int64       `gorm:"column:id;primaryKey" json:"id"`
	IDToko        int64       `gorm:"column:id_toko" json:"idToko"`
	NamaPengguna  string      `gorm:"column:nama_pengguna" json:"namaPengguna"`
	Email         string      `gorm:"column:email" json:"email"`
	KataSandi     string      `gorm:"column:kata_sandi" json:"kataSandi"`
	NamaLengkap   *string     `gorm:"column:nama_lengkap" json:"namaLengkap"`
	Grup          string      `gorm:"column:grup" json:"grup"`
	TglWktSimpan  timeutil.DT `gorm:"column:tgl_wkt_simpan" json:"tglWktSimpan"`
	TglWktEdit    timeutil.DT `gorm:"column:tgl_wkt_edit" json:"tglWktEdit"`
	StatusUser    string      `gorm:"column:status_user" json:"statusUser"`
	TerakhirLogin timeutil.DT `gorm:"column:terakhir_login" json:"terakhirLogin"`
	IPLogin       *string     `gorm:"column:ip_login" json:"ipLogin"`
	NegaraLogin   *string     `gorm:"column:negara_login" json:"negaraLogin"`
	ISPLogin      *string     `gorm:"column:isp_login" json:"ispLogin"`
	DeviceLogin   *string     `gorm:"column:device_login" json:"deviceLogin"`
}

func (Pengguna) TableName() string { return "stronex_pengguna" }

type GrupPengguna struct {
	ID       int64  `gorm:"column:id;primaryKey" json:"id"`
	IDToko   int64  `gorm:"column:id_toko" json:"idToko"`
	NamaGrup string `gorm:"column:nama_grup" json:"namaGrup"`
}

func (GrupPengguna) TableName() string { return "stronex_grup_pengguna" }

type GrupHakAkses struct {
	ID       int64  `gorm:"column:id;primaryKey" json:"id"`
	IDToko   int64  `gorm:"column:id_toko" json:"idToko"`
	IDGrup   int64  `gorm:"column:id_grup" json:"idGrup"`
	MenuCode string `gorm:"column:menu_code" json:"menuCode"`
	Tampil   string `gorm:"column:tampil" json:"tampil"`
	Simpan   string `gorm:"column:simpan" json:"simpan"`
	Ubah     string `gorm:"column:ubah" json:"ubah"`
	Hapus    string `gorm:"column:hapus" json:"hapus"`
}

func (GrupHakAkses) TableName() string { return "stronex_grup_pengguna_hak_akses" }

type Identitas struct {
	ID               int64   `gorm:"column:id;primaryKey" json:"id"`
	IDToko           int64   `gorm:"column:id_toko" json:"idToko"`
	Namatoko         string  `gorm:"column:namatoko" json:"namatoko"`
	Alamattoko       *string `gorm:"column:alamattoko" json:"alamattoko"`
	Nomortelptoko    *string `gorm:"column:nomortelptoko" json:"nomortelptoko"`
	Nomorwaowner     *string `gorm:"column:nomorwaowner" json:"nomorwaowner"`
	Alamatemailowner *string `gorm:"column:alamatemailowner" json:"alamatemailowner"`
}

func (Identitas) TableName() string { return "stronex_identitas" }

type Satuan struct {
	KdSatuan   int64  `gorm:"column:kd_satuan;primaryKey" json:"kdSatuan"`
	IDToko     int64  `gorm:"column:id_toko" json:"idToko"`
	NamaSatuan string `gorm:"column:nama_satuan" json:"namaSatuan"`
}

func (Satuan) TableName() string { return "stronex_satuan" }

type Kategori struct {
	KdKategoriBarang int64  `gorm:"column:kd_kategori_barang;primaryKey" json:"kdKategoriBarang"`
	IDToko           int64  `gorm:"column:id_toko" json:"idToko"`
	KategoriBarang   string `gorm:"column:kategori_barang" json:"kategoriBarang"`
}

func (Kategori) TableName() string { return "stronex_kategori_barang" }

type Barang struct {
	ID           int64       `gorm:"column:id;primaryKey" json:"id"`
	IDToko       int64       `gorm:"column:id_toko" json:"idToko"`
	KdBarang     string      `gorm:"column:kd_barang" json:"kdBarang"`
	NamaBarang   string      `gorm:"column:nama_barang" json:"namaBarang"`
	TglWktSimpan timeutil.DT `gorm:"column:tgl_wkt_simpan" json:"tglWktSimpan"`
	TglWktUbah   timeutil.DT `gorm:"column:tgl_wkt_ubah" json:"tglWktUbah"`
	FotoBarang   *string     `gorm:"column:foto_barang" json:"fotoBarang"`
	Deskripsi    *string     `gorm:"column:deskripsi_barang" json:"deskripsiBarang"`
	NamaPengguna *string     `gorm:"column:nama_pengguna" json:"namaPengguna"`
	Stok         int         `gorm:"column:stok" json:"stok"`
	KdSatuan     *int        `gorm:"column:kd_satuan" json:"kdSatuan"`
	JenisTrans   string      `gorm:"column:jenis_transaksi" json:"jenisTransaksi"`
	KdKategori   *int        `gorm:"column:kd_kategori_barang" json:"kdKategoriBarang"`
}

func (Barang) TableName() string { return "stronex_barang" }

type Harga struct {
	ID          int64  `gorm:"column:id;primaryKey" json:"id"`
	IDToko      int64  `gorm:"column:id_toko" json:"idToko"`
	IDBarang    int64  `gorm:"column:id_barang" json:"idBarang"`
	HargaBarang string `gorm:"column:harga_barang;type:decimal(14,2)" json:"hargaBarang"`
	Potongan    int    `gorm:"column:potongan" json:"potongan"`
	HargaModal  string `gorm:"column:harga_modal;type:decimal(14,2)" json:"hargaModal"`
}

func (Harga) TableName() string { return "stronex_harga" }

type HargaTemp struct {
	KdHargaTemp  int64       `gorm:"column:kd_harga_temp;primaryKey" json:"kdHargaTemp"`
	IDToko       int64       `gorm:"column:id_toko" json:"idToko"`
	IDBarang     int64       `gorm:"column:id_barang" json:"idBarang"`
	HargaBarang  string      `gorm:"column:harga_barang;type:decimal(14,2)" json:"hargaBarang"`
	HargaModal   string      `gorm:"column:harga_modal;type:decimal(14,2)" json:"hargaModal"`
	Potongan     int         `gorm:"column:potongan" json:"potongan"`
	NamaPengguna *string     `gorm:"column:nama_pengguna" json:"namaPengguna"`
	TglWktSimpan timeutil.DT `gorm:"column:tgl_wkt_simpan" json:"tglWktSimpan"`
}

func (HargaTemp) TableName() string { return "stronex_harga_temp" }

type HistoriHarga struct {
	KdHistoriHarga int64       `gorm:"column:kd_histori_harga;primaryKey" json:"kdHistoriHarga"`
	IDToko         int64       `gorm:"column:id_toko" json:"idToko"`
	IDBarang       int64       `gorm:"column:id_barang" json:"idBarang"`
	TglPenetappan  timeutil.DT `gorm:"column:tgl_penetappan" json:"tglPenetappan"`
	HargaModal     string      `gorm:"column:harga_modal;type:decimal(14,2)" json:"hargaModal"`
	HargaJual      string      `gorm:"column:harga_jual;type:decimal(14,2)" json:"hargaJual"`
	Disc           int         `gorm:"column:disc" json:"disc"`
}

func (HistoriHarga) TableName() string { return "stronex_histori_harga" }

type Supplier struct {
	ID           int64       `gorm:"column:id;primaryKey" json:"id"`
	IDToko       int64       `gorm:"column:id_toko" json:"idToko"`
	KdSuplier    string      `gorm:"column:kd_suplier" json:"kdSuplier"`
	NamaSuplier  string      `gorm:"column:nama_suplier" json:"namaSuplier"`
	Alamat       *string     `gorm:"column:alamat_suplier" json:"alamatSuplier"`
	NoTelpHp     *string     `gorm:"column:no_telp_hp" json:"noTelpHp"`
	TglSimpan    timeutil.DT `gorm:"column:tgl_wkt_simpan" json:"tglWktSimpan"`
	TglEdit      timeutil.DT `gorm:"column:tgl_wkt_edit" json:"tglWktEdit"`
	NamaPengguna *string     `gorm:"column:nama_pengguna" json:"namaPengguna"`
}

func (Supplier) TableName() string { return "stronex_supplier" }

type Penyetokkan struct {
	ID             int64       `gorm:"column:id;primaryKey" json:"id"`
	IDToko         int64       `gorm:"column:id_toko" json:"idToko"`
	KdPenyetokkan  string      `gorm:"column:kd_penyetokkan" json:"kdPenyetokkan"`
	TglWktNyetok   timeutil.DT `gorm:"column:tgl_wkt_nyetok" json:"tglWktNyetok"`
	UsernameNyetok *string     `gorm:"column:username_nyetok" json:"usernameNyetok"`
	TotalInputan   int         `gorm:"column:total_inputan_nyetok" json:"totalInputanNyetok"`
}

func (Penyetokkan) TableName() string { return "stronex_penyetokkan" }

type PenyetokkanDetail struct {
	KdNyetokDetail int64       `gorm:"column:kd_nyetok_detail;primaryKey" json:"kdNyetokDetail"`
	IDToko         int64       `gorm:"column:id_toko" json:"idToko"`
	IDPenyetokkan  int64       `gorm:"column:id_penyetokkan" json:"idPenyetokkan"`
	KdPenyetokkan  *string     `gorm:"column:kd_penyetokkan" json:"kdPenyetokkan"`
	IDBarang       int64       `gorm:"column:id_barang" json:"idBarang"`
	KdBarang       *string     `gorm:"column:kd_barang" json:"kdBarang"`
	Qty            int         `gorm:"column:qty" json:"qty"`
	StokTersisa    int         `gorm:"column:stok_tersisa" json:"stokTersisa"`
	TotalStok      int         `gorm:"column:total_stok" json:"totalStok"`
	NamaPengguna   *string     `gorm:"column:nama_pengguna" json:"namaPengguna"`
	TglWktInput    timeutil.DT `gorm:"column:tgl_wkt_input" json:"tglWktInput"`
}

func (PenyetokkanDetail) TableName() string { return "stronex_penyetokkan_detail" }

type Penjualan struct {
	ID                int64       `gorm:"column:id;primaryKey" json:"id"`
	IDToko            int64       `gorm:"column:id_toko" json:"idToko"`
	KdTansaksiJual    string      `gorm:"column:kd_tansaksi_jual" json:"kdTansaksiJual"`
	TglWktTransaksi   timeutil.DT `gorm:"column:tgl_wkt_transaksi" json:"tglWktTransaksi"`
	Deskripsi         *string     `gorm:"column:deskripsi" json:"deskripsi"`
	UsernameTransaksi *string     `gorm:"column:username_transaksi" json:"usernameTransaksi"`
	TotalQty          int         `gorm:"column:total_qty" json:"totalQty"`
	SubTotal          string      `gorm:"column:sub_total;type:decimal(14,2)" json:"subTotal"`
	YangDibayar       string      `gorm:"column:yang_dibayar;type:decimal(14,2)" json:"yangDibayar"`
	Kembalian         string      `gorm:"column:kembalian;type:decimal(14,2)" json:"kembalian"`
	JenisPembayaran   string      `gorm:"column:jenis_pembayaran" json:"jenisPembayaran"`
}

func (Penjualan) TableName() string { return "stronex_penjualan" }

type PenjualanDetail struct {
	KdTransJualDetail int64       `gorm:"column:kd_trans_jual_detail;primaryKey" json:"kdTransJualDetail"`
	IDToko            int64       `gorm:"column:id_toko" json:"idToko"`
	IDPenjualan       int64       `gorm:"column:id_penjualan" json:"idPenjualan"`
	KdTansaksiJual    *string     `gorm:"column:kd_tansaksi_jual" json:"kdTansaksiJual"`
	IDBarang          int64       `gorm:"column:id_barang" json:"idBarang"`
	KdBarang          *string     `gorm:"column:kd_barang" json:"kdBarang"`
	HargaModal        string      `gorm:"column:harga_modal;type:decimal(14,2)" json:"hargaModal"`
	HargaJual         string      `gorm:"column:harga_jual;type:decimal(14,2)" json:"hargaJual"`
	Qty               int         `gorm:"column:qty" json:"qty"`
	Disc              int         `gorm:"column:disc" json:"disc"`
	HargaDisc         string      `gorm:"column:harga_disc;type:decimal(14,2)" json:"hargaDisc"`
	TotalHargaJual    string      `gorm:"column:total_harga_jual;type:decimal(14,2)" json:"totalHargaJual"`
	NamaPengguna      *string     `gorm:"column:nama_pengguna" json:"namaPengguna"`
	TglWaktuInput     timeutil.DT `gorm:"column:tgl_waktu_input" json:"tglWaktuInput"`
}

func (PenjualanDetail) TableName() string { return "stronex_penjualan_detail" }

type Pembelian struct {
	ID                int64       `gorm:"column:id;primaryKey" json:"id"`
	IDToko            int64       `gorm:"column:id_toko" json:"idToko"`
	KdTansaksiBeli    string      `gorm:"column:kd_tansaksi_beli" json:"kdTansaksiBeli"`
	TglWktTransaksi   timeutil.DT `gorm:"column:tgl_wkt_transaksi" json:"tglWktTransaksi"`
	Deskripsi         *string     `gorm:"column:deskripsi" json:"deskripsi"`
	IDSuplier         *int64      `gorm:"column:id_suplier" json:"idSuplier"`
	UsernameTransaksi *string     `gorm:"column:username_transaksi" json:"usernameTransaksi"`
	TotalQty          int         `gorm:"column:total_qty" json:"totalQty"`
	SubTotal          string      `gorm:"column:sub_total;type:decimal(14,2)" json:"subTotal"`
	YangDibayar       string      `gorm:"column:yang_dibayar;type:decimal(14,2)" json:"yangDibayar"`
	Kembalian         string      `gorm:"column:kembalian;type:decimal(14,2)" json:"kembalian"`
}

func (Pembelian) TableName() string { return "stronex_pembelian" }

type PembelianDetail struct {
	KdTransBeliDetail int64       `gorm:"column:kd_trans_beli_detail;primaryKey" json:"kdTransBeliDetail"`
	IDToko            int64       `gorm:"column:id_toko" json:"idToko"`
	IDPembelian       int64       `gorm:"column:id_pembelian" json:"idPembelian"`
	KdTansaksiBeli    *string     `gorm:"column:kd_tansaksi_beli" json:"kdTansaksiBeli"`
	IDBarang          int64       `gorm:"column:id_barang" json:"idBarang"`
	KdBarang          *string     `gorm:"column:kd_barang" json:"kdBarang"`
	HargaBeli         string      `gorm:"column:harga_beli;type:decimal(14,2)" json:"hargaBeli"`
	Qty               int         `gorm:"column:qty" json:"qty"`
	Disc              int         `gorm:"column:disc" json:"disc"`
	HargaDisc         string      `gorm:"column:harga_disc;type:decimal(14,2)" json:"hargaDisc"`
	TotalHargaBeli    string      `gorm:"column:total_harga_beli;type:decimal(14,2)" json:"totalHargaBeli"`
	NamaPengguna      *string     `gorm:"column:nama_pengguna" json:"namaPengguna"`
	TglWaktuInput     timeutil.DT `gorm:"column:tgl_waktu_input" json:"tglWaktuInput"`
}

func (PembelianDetail) TableName() string { return "stronex_pembelian_detail" }

/* ---------- Biaya Operasional ---------- */

type Pengeluaran struct {
	ID           int64         `gorm:"column:id;primaryKey" json:"id"`
	IDToko       int64         `gorm:"column:id_toko" json:"idToko"`
	Tanggal      timeutil.DATE `gorm:"column:tanggal" json:"tanggal"`
	Kategori     string        `gorm:"column:kategori" json:"kategori"`
	Nominal      string        `gorm:"column:nominal;type:decimal(14,2)" json:"nominal"`
	Keterangan   *string       `gorm:"column:keterangan" json:"keterangan"`
	MetodeBayar  string        `gorm:"column:metode_bayar" json:"metodeBayar"`
	NamaPengguna *string       `gorm:"column:nama_pengguna" json:"namaPengguna"`
	TglWktInput  timeutil.DT   `gorm:"column:tgl_wkt_input" json:"tglWktInput"`
}

func (Pengeluaran) TableName() string { return "stronex_pengeluaran" }

/* ---------- Histori Print ---------- */

type HistoriPrintPemasukan struct {
	ID            int64         `gorm:"column:id;primaryKey" json:"id"`
	IDToko        int64         `gorm:"column:id_toko" json:"idToko"`
	KdPrintMasuk  string        `gorm:"column:kd_print_masuk" json:"kdPrintMasuk"`
	TglWktPrint   timeutil.DT   `gorm:"column:tgl_wkt_print" json:"tglWktPrint"`
	UsernamePrint *string       `gorm:"column:username_print" json:"usernamePrint"`
	DariTanggal   timeutil.DATE `gorm:"column:dari_tanggal" json:"dariTanggal"`
	SampaiTanggal timeutil.DATE `gorm:"column:sampai_tanggal" json:"sampaiTanggal"`
}

func (HistoriPrintPemasukan) TableName() string { return "stronex_historiprint_pemasukan" }

type HistoriPrintPengeluaran struct {
	ID            int64         `gorm:"column:id;primaryKey" json:"id"`
	IDToko        int64         `gorm:"column:id_toko" json:"idToko"`
	KdPrintKeluar string        `gorm:"column:kd_print_keluar" json:"kdPrintKeluar"`
	TglWktPrint   timeutil.DT   `gorm:"column:tgl_wkt_print" json:"tglWktPrint"`
	UsernamePrint *string       `gorm:"column:username_print" json:"usernamePrint"`
	DariTanggal   timeutil.DATE `gorm:"column:dari_tanggal" json:"dariTanggal"`
	SampaiTanggal timeutil.DATE `gorm:"column:sampai_tanggal" json:"sampaiTanggal"`
}

func (HistoriPrintPengeluaran) TableName() string { return "stronex_historiprint_pengeluaran" }

type HistoriPrintGantiShift struct {
	ID            int64       `gorm:"column:id;primaryKey" json:"id"`
	IDToko        int64       `gorm:"column:id_toko" json:"idToko"`
	KdPrintShift  string      `gorm:"column:kd_print_ganti_shift" json:"kdPrintGantiShift"`
	TglWktPrint   timeutil.DT `gorm:"column:tgl_wkt_print" json:"tglWktPrint"`
	UsernamePrint *string     `gorm:"column:username_print" json:"usernamePrint"`
}

func (HistoriPrintGantiShift) TableName() string { return "stronex_historiprint_gantishift" }
