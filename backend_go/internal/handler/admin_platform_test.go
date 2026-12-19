package handler

import "testing"

func TestValidasiSandiAdmin(t *testing.T) {
	for _, s := range []string{"", "1234567", "1234567890123456789012345678901234567890123456789012345678901234567890123"} {
		if validasiSandiAdmin(s) == "" {
			t.Fatalf("password dengan panjang %d harus ditolak", len(s))
		}
	}
	for _, s := range []string{"12345678", "password-uji-72"} {
		if pesan := validasiSandiAdmin(s); pesan != "" {
			t.Fatalf("password dengan panjang %d harus diterima: %s", len(s), pesan)
		}
	}
}

func TestAturanNonaktifAdmin(t *testing.T) {
	if alasanTolakNonaktifAdmin(1, 1, true, 2) == "" {
		t.Fatal("admin tidak boleh menonaktifkan akun sendiri")
	}
	if alasanTolakNonaktifAdmin(1, 2, true, 0) == "" {
		t.Fatal("admin aktif terakhir tidak boleh dinonaktifkan")
	}
	if alasan := alasanTolakNonaktifAdmin(1, 2, true, 1); alasan != "" {
		t.Fatalf("admin lain masih aktif harus diizinkan: %s", alasan)
	}
	if alasan := alasanTolakNonaktifAdmin(1, 2, false, 0); alasan != "" {
		t.Fatalf("akun yang sudah nonaktif boleh tetap nonaktif: %s", alasan)
	}
}

func TestAturanHapusAdmin(t *testing.T) {
	if alasanTolakHapusAdmin(1, 1, true, 2) == "" {
		t.Fatal("admin tidak boleh menghapus akun sendiri")
	}
	if alasanTolakHapusAdmin(1, 2, true, 0) == "" {
		t.Fatal("admin aktif terakhir tidak boleh dihapus")
	}
	if alasan := alasanTolakHapusAdmin(1, 2, true, 1); alasan != "" {
		t.Fatalf("admin lain masih aktif harus diizinkan: %s", alasan)
	}
	if alasan := alasanTolakHapusAdmin(1, 2, false, 0); alasan != "" {
		t.Fatalf("akun nonaktif boleh dihapus: %s", alasan)
	}
}
