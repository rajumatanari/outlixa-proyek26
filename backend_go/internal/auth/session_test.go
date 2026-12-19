package auth

import (
	"testing"
	"time"

	jwt "github.com/golang-jwt/jwt/v5"
)

// want = hasil chainLegacyHash("test123") dari sisi Node (bun -e),
// memastikan chain sama antara Go dan Node (kompatibel user import lama).
func TestChainLegacyHashParity(t *testing.T) {
	const want = "3ff4e82cd06afb5bba5fc47a1c3f91b849191c4d"
	if got := ChainLegacyHash("test123"); got != want {
		t.Fatalf("chain beda: got %q want %q", got, want)
	}
}

func TestIsLegacyHashFormat(t *testing.T) {
	if !IsLegacyHash(ChainLegacyHash("x")) {
		t.Fatal("hash chain harus dikenali legacy")
	}
	if IsLegacyHash("$2a$10$" + ChainLegacyHash("x")[:20]) {
		t.Fatal("hash bcrypt tidak boleh dikenali legacy")
	}
}

func TestSecondsUntilWibMidnightRange(t *testing.T) {
	s := SecondsUntilWibMidnight()
	if s < 60 || s > 86400 {
		t.Fatalf("detik ke tengah malam WIB keluar rentang: %d", s)
	}
}

func TestMidnightWIBIsPastMidnight(t *testing.T) {
	m := MidnightWIB().Unix()
	now := m - int64(SecondsUntilWibMidnight())
	if m <= now {
		t.Fatal("00.00 berikutnya harus di masa depan")
	}
	if seconds := m - now; seconds != int64(SecondsUntilWibMidnight()) {
		t.Fatalf("MidnightWIB %d != now+Seconds (%d)", m-now, SecondsUntilWibMidnight())
	}
}

func TestSignAndVerifyRoundTrip(t *testing.T) {
	secret := "unit-test-secret-belum-untuk-produk-xx"
	toko := int64(3)
	p := SessionPayload{UserID: 7, TokoID: &toko, Slug: StringPtr("toko-contoh"), Email: "a@b.id", NamaPengguna: "u", NamaLengkap: "U", Grup: "KASIR", Role: "TOKO"}
	token, err := Sign(secret, p)
	if err != nil {
		t.Fatalf("sign: %v", err)
	}
	got, err := Verify(secret, token)
	if err != nil {
		t.Fatalf("verify: %v", err)
	}
	if got.UserID != p.UserID || got.Role != p.Role || got.TokoID == nil || *got.TokoID != 3 {
		t.Fatalf("claims tidak bolak-balik: %+v", got)
	}
	if _, err := Verify(secret+"-x", token); err == nil {
		t.Fatal("verify harus gagal dengan secret salah")
	}
}

func TestVerifyRejectsWeakOrMissingClaims(t *testing.T) {
	secret := "unit-test-secret-belum-untuk-produk-xx"
	p := SessionPayload{
		UserID: 7, Grup: "KASIR", Role: "TOKO",
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(time.Hour)),
		},
	}

	tokenHS384, err := jwt.NewWithClaims(jwt.SigningMethodHS384, p).SignedString([]byte(secret))
	if err != nil {
		t.Fatalf("sign HS384: %v", err)
	}
	if _, err := Verify(secret, tokenHS384); err == nil {
		t.Fatal("verify harus menolak algoritma selain HS256")
	}

	tokenNone, err := jwt.NewWithClaims(jwt.SigningMethodNone, p).SignedString(jwt.UnsafeAllowNoneSignatureType)
	if err != nil {
		t.Fatalf("sign none: %v", err)
	}
	if _, err := Verify(secret, tokenNone); err == nil {
		t.Fatal("verify harus menolak alg none")
	}

	pTanpaExp := SessionPayload{UserID: 7, Grup: "KASIR", Role: "TOKO"}
	tokenTanpaExp, err := jwt.NewWithClaims(jwt.SigningMethodHS256, pTanpaExp).SignedString([]byte(secret))
	if err != nil {
		t.Fatalf("sign tanpa exp: %v", err)
	}
	if _, err := Verify(secret, tokenTanpaExp); err == nil {
		t.Fatal("verify harus menolak token tanpa exp")
	}

	pKedaluwarsa := SessionPayload{
		UserID: 7, Grup: "KASIR", Role: "TOKO",
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(-time.Minute)),
		},
	}
	tokenKedaluwarsa, err := jwt.NewWithClaims(jwt.SigningMethodHS256, pKedaluwarsa).SignedString([]byte(secret))
	if err != nil {
		t.Fatalf("sign kedaluwarsa: %v", err)
	}
	if _, err := Verify(secret, tokenKedaluwarsa); err == nil {
		t.Fatal("verify harus menolak token kedaluwarsa")
	}
}

func StringPtr(s string) *string { return &s }
