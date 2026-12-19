package config

import (
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
)

const minSecretLen = 32

// SHA-256 dari nilai placeholder lama yang pernah ter-publish di repo publik.
// Nilai asli tidak disimpan di kode; cukup hash untuk menolak konfigurasi lama.
var exposedSecretHashes = map[string]struct{}{
	"0cc3149a090a7d5a3f5d070c96c40d180ec7a0f157bada637ef04da6eb309f3a": {},
	"bea33f82fa32cf2f7c1655a7199fe885b207d1b40325c02216335b0554f77feb": {},
}

func validSecret(name, value string) error {
	if len(value) < minSecretLen {
		return fmt.Errorf("%s wajib minimal %d karakter", name, minSecretLen)
	}
	sum := sha256.Sum256([]byte(value))
	if _, exposed := exposedSecretHashes[hex.EncodeToString(sum[:])]; exposed {
		return fmt.Errorf("%s memakai nilai contoh yang sudah terekspos; buat secret acak baru", name)
	}
	return nil
}

type Config struct {
	DSN       string
	JWTSecret string
	Port      string
	Secure    bool // cookie Secure: env COOKIE_SECURE=true (produksi HTTPS)

	// Upload & utilitas (sama default config/env.ts Node)
	UploadPathRes  string // UPLOAD_PATH, default upload_data (absolut dalam handler)
	MaxUploadSize  int64  // MAX_UPLOAD_SIZE, default 3 MB
	UploadPath     string // nilai mentah env
	CRONSecret     string
	TrialDays      int
	TrustedProxies []string
	AllowedOrigins []string
}

func splitTrimmed(raw string) []string {
	items := make([]string, 0, 4)
	for _, v := range strings.Split(raw, ",") {
		if v = strings.TrimSpace(v); v != "" {
			items = append(items, v)
		}
	}
	return items
}

// dsnFromDatabaseURL: terima format mysql2 (DATABASE_URL Node) —
// mysql://user:pass@host:port/dbname — dan bentukkan DSN driver Go:
// [user[:pass]@]tcp(host:port)/dbname
func dsnFromDatabaseURL(raw string) (string, error) {
	u, err := url.Parse(raw)
	if err != nil {
		return "", fmt.Errorf("DATABASE_URL tidak valid: %w", err)
	}
	creds := ""
	if u.User != nil {
		if pass, ok := u.User.Password(); ok {
			creds = fmt.Sprintf("%s:%s@", u.User.Username(), pass)
		} else {
			creds = fmt.Sprintf("%s@", u.User.Username())
		}
	}
	host := u.Host
	if host == "" {
		return "", fmt.Errorf("DATABASE_URL tidak punya host")
	}
	dbname := strings.TrimPrefix(u.Path, "/")
	if dbname == "" {
		return "", fmt.Errorf("DATABASE_URL tidak punya nama database")
	}
	return fmt.Sprintf("%stcp(%s)/%s", creds, host, dbname), nil
}

func Load() (Config, error) {
	raw := os.Getenv("DATABASE_URL")
	if raw == "" {
		return Config{}, fmt.Errorf("DATABASE_URL wajib diisi")
	}
	dsn := raw
	if strings.HasPrefix(raw, "mysql://") {
		var err error
		if dsn, err = dsnFromDatabaseURL(raw); err != nil {
			return Config{}, err
		}
	} // else: anggap sudah format DSN driver Go

	secret := os.Getenv("JWT_SECRET")
	if err := validSecret("JWT_SECRET", secret); err != nil {
		return Config{}, err
	}
	cronSecret := os.Getenv("CRON_SECRET")
	if err := validSecret("CRON_SECRET", cronSecret); err != nil {
		return Config{}, err
	}
	// Secure aktif secara default; hanya boleh dimatikan eksplisit untuk dev HTTP.
	cookieSecure := !strings.EqualFold(strings.TrimSpace(os.Getenv("COOKIE_SECURE")), "false")

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	uploadPath := os.Getenv("UPLOAD_PATH")
	if uploadPath == "" {
		uploadPath = "upload_data"
	}
	maxUpload := int64(3 * 1024 * 1024)
	if v := os.Getenv("MAX_UPLOAD_SIZE"); v != "" {
		if n, err := strconv.ParseInt(v, 10, 64); err == nil && n > 0 {
			maxUpload = n
		}
	}
	trial := 14
	if v := os.Getenv("TRIAL_DAYS"); v != "" {
		if n, err := strconv.Atoi(v); err == nil && n > 0 {
			trial = n
		}
	}
	proxiesRaw := os.Getenv("TRUSTED_PROXIES")
	if strings.TrimSpace(proxiesRaw) == "" {
		proxiesRaw = "127.0.0.1,::1"
	}
	return Config{
		DSN:            dsn,
		JWTSecret:      secret,
		Port:           port,
		Secure:         cookieSecure,
		UploadPath:     uploadPath,
		UploadPathRes:  uploadPath,
		MaxUploadSize:  maxUpload,
		CRONSecret:     cronSecret,
		TrialDays:      trial,
		TrustedProxies: splitTrimmed(proxiesRaw),
		AllowedOrigins: splitTrimmed(os.Getenv("ALLOWED_ORIGINS")),
	}, nil
}
