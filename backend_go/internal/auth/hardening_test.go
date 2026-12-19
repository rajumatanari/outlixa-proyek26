package auth

import "testing"

func TestFingerprintStabilDanBeda(t *testing.T) {
	a := Fingerprint("$2a$10$hash-satu")
	b := Fingerprint("$2a$10$hash-dua")
	if a == "" || len(a) != 16 {
		t.Fatalf("fingerprint harus 16 hex, dapat %q", a)
	}
	if a != Fingerprint("$2a$10$hash-satu") {
		t.Fatal("fingerprint harus deterministik untuk hash yang sama")
	}
	if a == b {
		t.Fatal("hash berbeda harus menghasilkan fingerprint berbeda")
	}
	if a == Fingerprint("") {
		t.Fatal("hash kosong tidak boleh sama dengan hash valid")
	}
}

func TestNeedsRehashHanyaLegacy(t *testing.T) {
	if !NeedsRehash(ChainLegacyHash("rahasia")) {
		t.Fatal("hash chain harus perlu rehash")
	}
	if NeedsRehash("$2a$10$abcdefghijklmnopqrstuv") {
		t.Fatal("hash bcrypt tidak perlu rehash")
	}
}

func TestVerifyPasswordLegacyDanBcrypt(t *testing.T) {
	legacy := ChainLegacyHash("test123")
	if !VerifyPassword("test123", legacy) {
		t.Fatal("password legacy yang benar harus lolos")
	}
	if VerifyPassword("salah", legacy) {
		t.Fatal("password legacy yang salah harus ditolak")
	}
	bcryptHash, err := HashPassword("test123")
	if err != nil {
		t.Fatalf("hash bcrypt: %v", err)
	}
	if !VerifyPassword("test123", bcryptHash) {
		t.Fatal("password bcrypt yang benar harus lolos")
	}
	if VerifyPassword("salah", bcryptHash) {
		t.Fatal("password bcrypt yang salah harus ditolak")
	}
}
