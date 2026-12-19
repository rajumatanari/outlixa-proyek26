package auth

import (
	"crypto/md5"
	"crypto/sha1"
	"crypto/sha256"
	"crypto/sha512"
	"crypto/subtle"
	"encoding/hex"
	"fmt"
	"regexp"
	"strings"

	"golang.org/x/crypto/bcrypt"
)

var legacyRe = regexp.MustCompile(`^[a-f0-9]{40}$`)

// ChainLegacyHash: port chainLegacyHash() Node (lib/auth.ts) —
// MD5 → SHA1 → SHA256 → SHA512 → SHA1 (hex lowercase berurutan),
// untuk user hasil import sistem lama.
func ChainLegacyHash(input string) string {
	h := md5.Sum([]byte(input))
	s := hex.EncodeToString(h[:])

	h1 := sha1.Sum([]byte(s))
	s = hex.EncodeToString(h1[:])

	h2 := sha256.Sum256([]byte(s))
	s = hex.EncodeToString(h2[:])

	h3 := sha512.Sum512([]byte(s))
	s = hex.EncodeToString(h3[:])

	h4 := sha1.Sum([]byte(s))
	return hex.EncodeToString(h4[:])
}

// IsLegacyHash: true jika tersimpan berformat chain legacy (SHA1 hex 40 char).
func IsLegacyHash(stored string) bool { return legacyRe.MatchString(strings.ToLower(stored)) }

// VerifyPassword: cek bcrypt dulu, fallback chain legacy —
// sama urutannya dengan verifyPassword() Node.
func VerifyPassword(plain, stored string) bool {
	if IsLegacyHash(stored) {
		got := ChainLegacyHash(plain)
		// Bandingkan constant-time: hash legacy tidak rahasia, tapi
		// perbandingan biasa membocorkan waktu lewat timing side-channel.
		return subtle.ConstantTimeCompare([]byte(got), []byte(strings.ToLower(stored))) == 1
	}
	return bcrypt.CompareHashAndPassword([]byte(stored), []byte(plain)) == nil
}

// NeedsRehash: true jika hash tersimpan masih format legacy dan sebaiknya
// di-upgrade ke bcrypt setelah verifikasi berhasil.
func NeedsRehash(stored string) bool { return IsLegacyHash(stored) }

// HashPassword: bcrypt cost 10 (sama Node hashPassword).
func HashPassword(plain string) (string, error) {
	b, err := bcrypt.GenerateFromPassword([]byte(plain), 10)
	if err != nil {
		return "", fmt.Errorf("hash password: %w", err)
	}
	return string(b), nil
}

// ValidEmail replika aturan Zod loginSchema: non-empty setelah trim + format email.
// Zod pakai regex RFC-lean; di sini format minimum "nama@domain.tld".
func ValidEmail(raw string) bool {
	email := strings.TrimSpace(raw)
	if email == "" {
		return false
	}
	re := regexp.MustCompile(`^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$`)
	return re.MatchString(email)
}
