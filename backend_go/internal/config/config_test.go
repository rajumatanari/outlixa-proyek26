package config

import (
	"strings"
	"testing"
)

func TestValidSecret(t *testing.T) {
	if err := validSecret("JWT_SECRET", strings.Repeat("a", 31)); err == nil {
		t.Fatal("secret 31 karakter harus ditolak")
	}
	if err := validSecret("JWT_SECRET", strings.Repeat("a", 32)); err != nil {
		t.Fatalf("secret 32 karakter harus diterima: %v", err)
	}
	if err := validSecret("CRON_SECRET", ""); err == nil {
		t.Fatal("secret kosong harus ditolak")
	}
}

func TestSplitTrimmed(t *testing.T) {
	got := splitTrimmed(" http://a.test , ,http://b.test ")
	if len(got) != 2 || got[0] != "http://a.test" || got[1] != "http://b.test" {
		t.Fatalf("splitTrimmed salah: %#v", got)
	}
	if len(splitTrimmed(" , ")) != 0 {
		t.Fatal("daftar kosong harus jadi slice kosong")
	}
}
