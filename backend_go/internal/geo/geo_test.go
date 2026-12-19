package geo

import (
	"context"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
	"time"
)

func TestLookupPublikDanCache(t *testing.T) {
	var panggilan int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		atomic.AddInt32(&panggilan, 1)
		if r.URL.Path != "/8.8.8.8" {
			t.Fatalf("path tak terduga: %s", r.URL.Path)
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"success":true,"country":"United States","connection":{"isp":"Google LLC","org":"Google"}}`))
	}))
	defer srv.Close()

	c := NewClient()
	c.baseURL = srv.URL
	info := c.Lookup(context.Background(), "8.8.8.8")
	if info.Negara != "United States" || info.ISP != "Google LLC" {
		t.Fatalf("hasil salah: %+v", info)
	}
	info2 := c.Lookup(context.Background(), "8.8.8.8")
	if info2 != info {
		t.Fatalf("lookup kedua harus sama: %+v", info2)
	}
	if atomic.LoadInt32(&panggilan) != 1 {
		t.Fatalf("API harus dipanggil sekali karena cache, dapat %d", panggilan)
	}
}

func TestLookupIPLokalTanpaAPI(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		t.Fatal("IP lokal tidak boleh memanggil API")
	}))
	defer srv.Close()
	c := NewClient()
	c.baseURL = srv.URL
	for _, ip := range []string{"127.0.0.1", "::1", "192.168.1.5", "10.0.0.2"} {
		info := c.Lookup(context.Background(), ip)
		if info.Negara != "Lokal" || info.ISP != "Jaringan lokal" {
			t.Fatalf("%s harus lokal: %+v", ip, info)
		}
	}
}

func TestLookupGagalTetapAman(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	}))
	defer srv.Close()
	c := NewClient()
	c.baseURL = srv.URL
	c.httpClient = &http.Client{Timeout: 500 * time.Millisecond}
	info := c.Lookup(context.Background(), "1.1.1.1")
	if info.Negara != "Tidak diketahui" || info.ISP != "Tidak diketahui" {
		t.Fatalf("gagal API harus fallback: %+v", info)
	}
	info = c.Lookup(context.Background(), "bukan-ip")
	if info.Negara != "Tidak diketahui" || info.ISP != "Tidak diketahui" {
		t.Fatalf("IP invalid harus fallback: %+v", info)
	}
}
