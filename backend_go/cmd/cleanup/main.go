// cleanup: hapus sisa data smoke test (toko by email owner atau nama).
// Pakai: go run ./cmd/cleanup smoke.go.2026@stronex.test
package main

import (
	"fmt"
	"log"
	"os"
	"strings"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	gormlog "gorm.io/gorm/logger"

	"stronex/backend/internal/config"
)

func dsnGo(dsn string) string {
	if strings.Contains(dsn, "parseTime=") {
		return dsn
	}
	if i := strings.Index(dsn, "?"); i >= 0 {
		return dsn + "&parseTime=true&loc=UTC"
	}
	return dsn + "?parseTime=true&loc=UTC"
}

func main() {
	if len(os.Args) < 2 {
		log.Fatalf("pakai: cleanup <email-owner> [ <email-owner> ... ]")
	}
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config: %v", err)
	}
	db, err := gorm.Open(mysql.Open(dsnGo(cfg.DSN)), &gorm.Config{
		Logger: gormlog.Default.LogMode(gormlog.Warn),
	})
	if err != nil {
		log.Fatalf("db: %v", err)
	}

	total := 0
	for _, email := range os.Args[1:] {
		var ids []int64
		if err := db.Table("saas_toko").Select("id").Where("email_owner = ?", email).Scan(&ids).Error; err != nil {
			log.Fatalf("cari toko %s: %v", email, err)
		}
		if len(ids) == 0 {
			fmt.Printf("%s: tidak ada toko\n", email)
			continue
		}
		for _, id := range ids {
			for _, tbl := range []string{
				"stronex_grup_pengguna_hak_akses", "stronex_grup_pengguna",
				"stronex_pengguna", "stronex_identitas", "saas_langganan",
				"saas_invoice", "saas_log_aktivitas",
				"stronex_penjualan_detail", "stronex_penjualan",
				"stronex_penyetokkan_detail", "stronex_penyetokkan",
				"stronex_pembelian_detail", "stronex_pembelian",
				"stronex_historiprint_pemasukan", "stronex_historiprint_pengeluaran",
			} {
				res := db.Exec("DELETE FROM "+tbl+" WHERE id_toko = ?", id)
				if res.Error != nil {
					fmt.Printf("  %s: %v\n", tbl, res.Error)
					continue
				}
				total += int(res.RowsAffected)
			}
			res := db.Exec("DELETE FROM saas_toko WHERE id = ?", id)
			total += int(res.RowsAffected)
		}
		fmt.Printf("%s: bersih (rows=%d)\n", email, total)
	}
}
