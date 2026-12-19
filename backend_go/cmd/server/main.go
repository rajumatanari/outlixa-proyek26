package main

import (
	"context"
	"log"
	"net"
	"net/http"
	"net/url"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	gormlog "gorm.io/gorm/logger"

	"stronex/backend/internal/config"
	"stronex/backend/internal/handler"
)

func getHealth(c *gin.Context) {
	db := c.MustGet("db").(*gorm.DB)
	sqlDB, err := db.DB()
	if err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"ok": false, "db": "down"})
		return
	}
	ctx, cancel := context.WithTimeout(c, 3*time.Second)
	defer cancel()
	if err := sqlDB.PingContext(ctx); err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"ok": false, "db": "down"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "db": "up"})
}

func securityHeaders() gin.HandlerFunc {
	return func(c *gin.Context) {
		h := c.Writer.Header()
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "DENY")
		h.Set("Referrer-Policy", "strict-origin-when-cross-origin")
		h.Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
		h.Set("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'")
		if c.Request.TLS != nil || strings.EqualFold(c.GetHeader("X-Forwarded-Proto"), "https") {
			h.Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
		}
		c.Next()
	}
}

func sameOriginGuard(daftarOrigin []string) gin.HandlerFunc {
	izinkan := map[string]bool{}
	for _, o := range daftarOrigin {
		if o = strings.TrimSpace(o); o != "" {
			izinkan[strings.ToLower(o)] = true
		}
	}
	cocok := func(originHost string, c *gin.Context) bool {
		if izinkan[strings.ToLower(originHost)] {
			return true
		}
		// Host asli (browser) atau X-Forwarded-Host (di belakang proxy Next).
		for _, h := range []string{c.Request.Host, c.GetHeader("X-Forwarded-Host")} {
			if h != "" && strings.EqualFold(originHost, strings.TrimSpace(h)) {
				return true
			}
		}
		// Dev lokal: frontend :3000 → backend :8080 berbeda port tapi sama
		// loopback. Browser tidak mungkin memalsukan Origin loopback dari
		// halaman internet, jadi ini aman untuk CSRF.
		return loopbackHost(originHost) &&
			(loopbackHost(c.Request.Host) || loopbackHost(c.GetHeader("X-Forwarded-Host")))
	}
	return func(c *gin.Context) {
		switch c.Request.Method {
		case http.MethodGet, http.MethodHead, http.MethodOptions:
			c.Next()
			return
		}
		// Endpoint mutasi hanya JSON dan same-origin. Tolak request lintas
		// situs yang membawa cookie sesi (lapisan CSRF di samping SameSite).
		if origin := strings.TrimSpace(c.GetHeader("Origin")); origin != "" {
			u, err := url.Parse(origin)
			if err != nil || !cocok(u.Host, c) {
				c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Origin tidak diizinkan."})
				return
			}
		} else if !loopbackHost(c.Request.Host) && !loopbackHost(c.GetHeader("X-Forwarded-Host")) {
			// Origin kosong di luar loopback = klien non-browser yang bisa
			// melampirkan cookie sesi tanpa Origin (CSRF lewat script). Tolak.
			c.AbortWithStatusJSON(http.StatusForbidden, gin.H{"ok": false, "pesan": "Permintaan tanpa Origin ditolak."})
			return
		}
		c.Next()
	}
}

// loopbackHost: true untuk localhost / 127.0.0.0/8 / ::1 (dengan/tanpa port).
func loopbackHost(hostport string) bool {
	hostport = strings.TrimSpace(hostport)
	if hostport == "" {
		return false
	}
	host := hostport
	if h, _, err := net.SplitHostPort(hostport); err == nil {
		host = h
	} else if i := strings.LastIndex(hostport, ":"); i > 0 && !strings.Contains(hostport, "]") {
		host = hostport[:i] // host:port tanpa bracket
	}
	host = strings.Trim(host, "[]")
	if strings.EqualFold(host, "localhost") {
		return true
	}
	ip := net.ParseIP(host)
	return ip != nil && ip.IsLoopback()
}

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config: %v", err)
	}

	db, err := gorm.Open(mysql.Open(dsnGo(cfg.DSN)), &gorm.Config{
		Logger: gormlog.Default.LogMode(gormlog.Warn),
	})
	if err != nil {
		log.Fatalf("mariaDB: %v", err)
	}
	if sqlDB, err := db.DB(); err == nil {
		sqlDB.SetMaxOpenConns(10)
		sqlDB.SetMaxIdleConns(5)
		sqlDB.SetConnMaxLifetime(5 * time.Minute)
	}

	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	if err := r.SetTrustedProxies(cfg.TrustedProxies); err != nil {
		log.Fatalf("trusted proxies: %v", err)
	}
	r.Use(gin.Logger(), gin.Recovery(), securityHeaders(), sameOriginGuard(cfg.AllowedOrigins))

	r.Use(func(c *gin.Context) {
		c.Set("db", db)
		c.Next()
	})

	h := handler.New(db, cfg)

	r.GET("/healthz", getHealth)

	/* ---------- auth ---------- */
	r.POST("/api/auth/login", h.Login)
	r.POST("/api/auth/login-pengelola", h.LoginPengelola)
	r.POST("/api/auth/register", h.Register)
	r.POST("/api/auth/logout", h.Logout)
	r.GET("/api/auth/me", h.Me)

	/* ---------- master data POS ---------- */
	r.GET("/api/kategori", h.KategoriGet)
	r.POST("/api/kategori", h.KategoriPost)
	r.PATCH("/api/kategori", h.KategoriPatch)
	r.DELETE("/api/kategori", h.KategoriDelete)

	r.GET("/api/satuan", h.SatuanGet)
	r.POST("/api/satuan", h.SatuanPost)
	r.PATCH("/api/satuan", h.SatuanPatch)
	r.DELETE("/api/satuan", h.SatuanDelete)

	r.GET("/api/supplier", h.SupplierGet)
	r.POST("/api/supplier", h.SupplierPost)
	r.PATCH("/api/supplier", h.SupplierPatch)
	r.DELETE("/api/supplier", h.SupplierDelete)

	r.GET("/api/barang", h.BarangGet)
	r.POST("/api/barang", h.BarangPost)
	r.PATCH("/api/barang", h.BarangPatch)
	r.DELETE("/api/barang", h.BarangDelete)

	r.GET("/api/identitas", h.IdentitasGet)
	r.PATCH("/api/identitas", h.IdentitasPatch)

	r.GET("/api/kasir/barang", h.KasirBarangGet)

	/* ---------- pengguna / grup / hak akses / menu ---------- */
	r.GET("/api/pengguna", h.PenggunaGet)
	r.POST("/api/pengguna", h.PenggunaPost)
	r.PATCH("/api/pengguna", h.PenggunaPatch)
	r.PATCH("/api/pengguna/password", h.PenggunaPasswordPatch)
	r.DELETE("/api/pengguna", h.PenggunaDelete)

	r.GET("/api/grup", h.GrupGet)
	r.POST("/api/grup", h.GrupPost)
	r.DELETE("/api/grup", h.GrupDelete)

	r.GET("/api/hak-akses", h.HakAksesGet)
	r.PUT("/api/hak-akses", h.HakAksesPut)

	r.GET("/api/menu", h.MenuGet)
	r.PATCH("/api/menu", h.MenuPatch)
	r.POST("/api/menu/urutan", h.MenuUrutanPost)
	r.GET("/api/menu/sidebar", h.MenuSidebarGet)

	/* ---------- transaksi ---------- */
	r.POST("/api/penjualan", h.PenjualanPost)
	r.GET("/api/penjualan", h.PenjualanGet)
	r.DELETE("/api/penjualan", h.PenjualanDelete)

	r.POST("/api/pembelian", h.PembelianPost)
	r.GET("/api/pembelian", h.PembelianGet)
	r.DELETE("/api/pembelian", h.PembelianDelete)

	r.POST("/api/penyetokkan", h.PenyetokkanPost)
	r.GET("/api/penyetokkan", h.PenyetokkanGet)

	r.GET("/api/setting-harga", h.SettingHargaGet)
	r.PUT("/api/setting-harga", h.SettingHargaPut)
	r.PATCH("/api/setting-harga", h.SettingHargaPatch)

	/* ---------- biaya operasional ---------- */
	r.GET("/api/pengeluaran", h.PengeluaranGet)
	r.POST("/api/pengeluaran", h.PengeluaranPost)
	r.PATCH("/api/pengeluaran", h.PengeluaranPatch)
	r.DELETE("/api/pengeluaran", h.PengeluaranDelete)

	/* ---------- laporan ---------- */
	r.GET("/api/laporan/:jenis", h.LaporanGet)
	r.GET("/api/laporan/histori-print", h.HistoriPrintGet)
	r.POST("/api/laporan/histori-print", h.HistoriPrintPost)

	/* ---------- dashboard helper frontend (+ paket publik pricing) ---------- */
	r.GET("/api/dashboard/pos", h.DashboardPosGet)
	r.GET("/api/dashboard/platform", h.DashboardPlatformGet)
	r.GET("/api/paket", h.PaketPublikGet)

	/* ---------- file statis upload ---------- */
	r.GET("/api/file/*path", h.FileGet)
	r.OPTIONS("/api/file/*path", h.FileOptions)

	/* ---------- platform ---------- */
	r.GET("/api/platform/admin", h.AdminPlatformGet)
	r.POST("/api/platform/admin", h.AdminPlatformPost)
	r.PATCH("/api/platform/admin", h.AdminPlatformPatch)
	r.DELETE("/api/platform/admin", h.AdminPlatformDelete)

	r.GET("/api/platform/paket", h.PaketGet)
	r.PATCH("/api/platform/paket", h.PaketPatch)

	r.GET("/api/platform/toko", h.TokoGet)
	r.PATCH("/api/platform/toko", h.TokoPatch)
	r.GET("/api/platform/toko/detail", h.TokoDetailGet)
	r.POST("/api/platform/toko/pengguna", h.TokoPenggunaPost)
	r.PATCH("/api/platform/toko/pengguna", h.TokoPenggunaPatch)
	r.DELETE("/api/platform/toko/pengguna", h.TokoPenggunaDelete)

	r.GET("/api/platform/rekening", h.RekeningGet)
	r.POST("/api/platform/rekening", h.RekeningPost)
	r.PATCH("/api/platform/rekening", h.RekeningPatch)
	r.DELETE("/api/platform/rekening", h.RekeningDelete)

	r.GET("/api/platform/invoice", h.InvoiceGet)
	r.PATCH("/api/platform/invoice", h.InvoicePatch)

	r.GET("/api/platform/log", h.PlatformLogGet)

	/* ---------- billing toko ---------- */
	r.GET("/api/billing", h.BillingGet)
	r.POST("/api/billing", h.BillingPost)

	/* ---------- cron kedaluwarsa ---------- */
	r.GET("/api/cron/kedaluwarsa", h.CronKedaluwarsaGet)
	r.POST("/api/cron/kedaluwarsa", h.CronKedaluwarsaPost)

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           r,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       60 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       120 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	go func() {
		log.Printf("backend_go listen :%s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("listen: %v", err)
		}
	}()

	<-ctx.Done() // graceful shutdown
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Printf("shutdown: %v", err)
	}
}

// dsnGo: pastikan DSN driver punya parseTime=true&loc=UTC agar paritas
// dengan mysql2 "timezone: Z" (website/src/lib/db.ts).
func dsnGo(dsn string) string {
	if strings.Contains(dsn, "parseTime=") {
		return dsn
	}
	if i := strings.Index(dsn, "?"); i >= 0 {
		return dsn + "&parseTime=true&loc=UTC"
	}
	return dsn + "?parseTime=true&loc=UTC"
}
