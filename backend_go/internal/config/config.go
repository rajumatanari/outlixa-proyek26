package config

import (
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	DSN       string
	JWTSecret string
	Port      string
	Secure    bool // cookie Secure: env COOKIE_SECURE=true (produksi HTTPS)

	// Upload & utilitas (sama default config/env.ts Node)
	UploadPathRes string // UPLOAD_PATH, default upload_data (absolut dalam handler)
	MaxUploadSize int64  // MAX_UPLOAD_SIZE, default 3 MB
	UploadPath    string // nilai mentah env
	CRONSecret    string
	TrialDays     int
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
	if len(secret) < 16 {
		return Config{}, fmt.Errorf("JWT_SECRET wajib minimal 16 karakter")
	}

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
	return Config{
		DSN:           dsn,
		JWTSecret:     secret,
		Port:          port,
		Secure:        os.Getenv("COOKIE_SECURE") == "true",
		UploadPath:    uploadPath,
		UploadPathRes: uploadPath,
		MaxUploadSize: maxUpload,
		CRONSecret:    os.Getenv("CRON_SECRET"),
		TrialDays:     trial,
	}, nil
}
