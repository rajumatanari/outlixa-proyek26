package handler

import (
	"context"
	"testing"
)

func TestRingkasPerangkat(t *testing.T) {
	kasus := []struct {
		nama string
		ua   string
		mau  string
	}{
		{
			"Chrome Windows",
			"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
			"Chrome di Windows",
		},
		{
			"Edge Windows",
			"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
			"Edge di Windows",
		},
		{
			"Safari iPhone",
			"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
			"Safari di iPhone",
		},
		{
			"Chrome Android",
			"Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
			"Chrome di Android",
		},
		{
			"Firefox macOS",
			"Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:131.0) Gecko/20100101 Firefox/131.0",
			"Firefox di macOS",
		},
		{"curl", "curl/8.5.0", "curl"},
		{"kosong", "", "Tidak diketahui"},
		{"tak dikenal", "aplikasi-aneh/1.0", "Tidak diketahui"},
	}
	for _, k := range kasus {
		if got := ringkasPerangkat(k.ua); got != k.mau {
			t.Errorf("%s: dapat %q, mau %q", k.nama, got, k.mau)
		}
	}
}

func TestAmbilLoginMetaIPLokal(t *testing.T) {
	meta := ambilLoginMeta(context.Background(), "127.0.0.1", "curl/8.5.0")
	if meta.IP != "127.0.0.1" || meta.Negara != "Lokal" || meta.ISP != "Jaringan lokal" || meta.Device != "curl" {
		t.Fatalf("metadata lokal salah: %+v", meta)
	}
	meta = ambilLoginMeta(context.Background(), "bukan-ip", "")
	if meta.IP != "Tidak diketahui" || meta.Device != "Tidak diketahui" {
		t.Fatalf("IP invalid harus fallback: %+v", meta)
	}
}
