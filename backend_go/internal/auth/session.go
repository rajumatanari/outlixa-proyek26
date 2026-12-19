package auth

import (
	"crypto/sha256"
	"encoding/hex"
	"time"

	jwt "github.com/golang-jwt/jwt/v5"
)

// CookieName sama dengan sisi Node (src/lib/auth.ts) agar token paralel
// versi "Fase 1 auth" tetap kompatibel.
const CookieName = "ms_session"

// SessionPayload field JSON == keys payload Node (SessionPayload di lib/auth.ts)
// supaya token buatan Go terbaca Node dan sebaliknya.
type SessionPayload struct {
	UserID       int64   `json:"userId"`
	TokoID       *int64  `json:"tokoId"` // null untuk akun PLATFORM
	Slug         *string `json:"slug"`
	Email        string  `json:"email"`
	NamaPengguna string  `json:"namaPengguna"`
	NamaLengkap  string  `json:"namaLengkap"`
	Grup         string  `json:"grup"`
	Role         string  `json:"role"` // "TOKO" | "PLATFORM"
	// SesiFingerprint: potongan hash password tersimpan saat token dibuat.
	// Dipakai untuk mencabut sesi lama saat password diganti / akun dihapus.
	SesiFingerprint string `json:"sf,omitempty"`
	jwt.RegisteredClaims
}

const wibOffsetSec = 7 * 3600 // WIB = UTC+7, tanpa DST

// SecondsUntilWibMidnight: detik sampai pukul 00.00 WIB berikutnya.
// Sesi reset tengah malam (backend-go.md §4). Port dari secondsUntilWibMidnight().
func SecondsUntilWibMidnight() int {
	shifted := time.Now().Unix() + int64(wibOffsetSec)
	dayStart := shifted - (shifted % 86400)
	nextMidnight := dayStart + 86400 - int64(wibOffsetSec)
	secs := nextMidnight - time.Now().Unix()
	if secs < 60 {
		secs = 60
	}
	return int(secs)
}

// MidnightWIB: waktu absolut 00.00 WIB berikutnya.
func MidnightWIB() time.Time {
	return time.Now().Add(time.Duration(SecondsUntilWibMidnight()) * time.Second)
}

// Sign: HS256, secret sama, exp = 00.00 WIB berikutnya (tanpa refresh token).
func Sign(secret string, p SessionPayload) (string, error) {
	now := jwt.NewNumericDate(time.Now())
	p.RegisteredClaims = jwt.RegisteredClaims{
		IssuedAt:  now,
		ExpiresAt: jwt.NewNumericDate(MidnightWIB()),
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, p).SignedString([]byte(secret))
}

// Verify: parse + validasi exp bawaan. Error = token mati/salah.
func Verify(secret, tokenStr string) (*SessionPayload, error) {
	claims := &SessionPayload{}
	token, err := jwt.ParseWithClaims(
		tokenStr,
		claims,
		func(t *jwt.Token) (interface{}, error) {
			return []byte(secret), nil
		},
		jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Alg()}),
		jwt.WithExpirationRequired(),
	)
	if err != nil {
		return nil, err
	}
	if !token.Valid {
		return nil, jwt.ErrTokenInvalidClaims
	}
	return claims, nil
}

// CookieMaxAge: detik ikut exp JWT (satu sumber waktu: MidnightWIB).
func CookieMaxAge() int { return SecondsUntilWibMidnight() }

// Fingerprint: sidik jari non-rahasia dari hash password tersimpan.
// Cukup untuk mendeteksi pergantian password tanpa menyimpan hash di token.
func Fingerprint(storedHash string) string {
	sum := sha256.Sum256([]byte(storedHash))
	return hex.EncodeToString(sum[:8])
}
