package handler

import (
	"testing"
	"time"

	"stronex/backend/internal/auth"
)

func TestIzinDefaultRegister(t *testing.T) {
	for _, kode := range []string{"nav_barang", "nav_menu", "nav_hapus_penjualan", "nav_hak_akses"} {
		if tpl, sp, ub, hp := izinDefaultRegister("Developer", kode); tpl != "True" || sp != "True" || ub != "True" || hp != "True" {
			t.Fatalf("Developer %s harus penuh: %s/%s/%s/%s", kode, tpl, sp, ub, hp)
		}
	}
	for _, kode := range []string{"nav_hapus_penjualan", "nav_hapus_pembelian"} {
		if tpl, sp, ub, hp := izinDefaultRegister("KASIR", kode); tpl != "False" || sp != "False" || ub != "False" || hp != "False" {
			t.Fatalf("KASIR %s harus tanpa izin: %s/%s/%s/%s", kode, tpl, sp, ub, hp)
		}
	}
	for _, kode := range []string{"nav_menu", "nav_hak_akses", "nav_reset_data", "nav_import_db", "nav_export_db"} {
		if tpl, sp, ub, hp := izinDefaultRegister("KASIR", kode); tpl != "True" || sp != "False" || ub != "False" || hp != "False" {
			t.Fatalf("KASIR %s harus tampil saja: %s/%s/%s/%s", kode, tpl, sp, ub, hp)
		}
	}
	if tpl, sp, ub, hp := izinDefaultRegister("admin", "nav_barang"); tpl != "True" || sp != "True" || ub != "False" || hp != "False" {
		t.Fatalf("admin nav_barang harus tampil+simpan: %s/%s/%s/%s", tpl, sp, ub, hp)
	}
}

func TestSecretSama(t *testing.T) {
	if !secretSama("rahasia-uji", "rahasia-uji") {
		t.Fatal("nilai sama harus true")
	}
	if secretSama("rahasia-uji", "rahasia-uji2") {
		t.Fatal("nilai beda harus false")
	}
	if secretSama("", "") {
		t.Fatal("string kosong tidak boleh dianggap cocok")
	}
}

func TestBolehAksesFileTanpaDB(t *testing.T) {
	h := &Handler{}
	if ok, err := h.bolehAksesFile(&auth.SessionPayload{Role: "PLATFORM"}, "bukti-bayar/a.pdf", "bukti-bayar"); err != nil || !ok {
		t.Fatal("PLATFORM harus boleh bukti bayar")
	}
	if ok, _ := h.bolehAksesFile(&auth.SessionPayload{Role: "PLATFORM"}, "barang/a.jpg", "barang"); ok {
		t.Fatal("PLATFORM tidak boleh akses foto barang")
	}
	if ok, _ := h.bolehAksesFile(&auth.SessionPayload{Role: "TOKO"}, "barang/a.jpg", "barang"); ok {
		t.Fatal("TOKO tanpa tokoId harus ditolak")
	}
}

func TestMimeSesuai(t *testing.T) {
	if !mimeSesuai("jpg", "image/jpeg") || !mimeSesuai("jpeg", "image/jpeg") ||
		!mimeSesuai("png", "image/png") || !mimeSesuai("webp", "image/webp") ||
		!mimeSesuai("pdf", "application/pdf") {
		t.Fatal("mime yang didukung harus cocok")
	}
	if mimeSesuai("jpg", "text/html") || mimeSesuai("pdf", "image/png") ||
		mimeSesuai("gif", "image/gif") || mimeSesuai("jpg", "image/svg+xml") {
		t.Fatal("mime tidak sesuai/tidak didukung harus ditolak")
	}
}

func TestUrlMenuAman(t *testing.T) {
	for _, u := range []string{"/pos/barang", "/pos/laporan?dari=2026-01-01", "/"} {
		if !urlMenuAman(u) {
			t.Fatalf("URL internal %q harus diterima", u)
		}
	}
	for _, u := range []string{"", "javascript:alert(1)", "//evil.example", "https://evil.example", "/pos/a b", "/pos/../admin", "/pos\\evil"} {
		if urlMenuAman(u) {
			t.Fatalf("URL %q harus ditolak", u)
		}
	}
}

func TestRateLimiter(t *testing.T) {
	rl := newRateLimiter(2, time.Minute)
	awal := time.Unix(1_700_000_000, 0)
	if ok, _ := rl.allow("ip:1", awal); !ok {
		t.Fatal("percobaan pertama harus diizinkan")
	}
	if ok, _ := rl.allow("ip:1", awal.Add(10*time.Second)); !ok {
		t.Fatal("percobaan kedua harus diizinkan")
	}
	ok, tunggu := rl.allow("ip:1", awal.Add(20*time.Second))
	if ok || tunggu <= 0 {
		t.Fatal("percobaan ketiga harus ditolak dengan Retry-After")
	}
	if ok, _ := rl.allow("ip:2", awal.Add(20*time.Second)); !ok {
		t.Fatal("kunci berbeda tidak boleh terpengaruh")
	}
	if ok, _ := rl.allow("ip:1", awal.Add(time.Minute+time.Second)); !ok {
		t.Fatal("setelah jendela lewat harus diizinkan lagi")
	}
}
