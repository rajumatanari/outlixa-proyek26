// query: jalankan SQL baca saja dari CLI (debug/smoke).
// Pakai: go run ./cmd/query "SELECT id, sub_total FROM outlixa_penjualan LIMIT 3"
package main

import (
	"fmt"
	"log"
	"os"
	"strings"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	gormlog "gorm.io/gorm/logger"

	"outlixa/backend/internal/config"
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
		log.Fatalf("pakai: query <sql>")
	}
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config: %v", err)
	}
	db, err := gorm.Open(mysql.Open(dsnGo(cfg.DSN)), &gorm.Config{
		Logger: gormlog.Default.LogMode(gormlog.Silent),
	})
	if err != nil {
		log.Fatalf("db: %v", err)
	}
	rows, err := db.Raw(os.Args[1]).Rows()
	if err != nil {
		log.Fatalf("sql: %v", err)
	}
	defer rows.Close()
	cols, _ := rows.Columns()
	fmt.Println(strings.Join(cols, "\t"))
	vals := make([]any, len(cols))
	for i := range vals {
		var s any
		vals[i] = &s
	}
	for rows.Next() {
		if err := rows.Scan(vals...); err != nil {
			log.Fatalf("scan: %v", err)
		}
		out := make([]string, len(cols))
		for i, p := range vals {
			p := p.(*any)
			switch v := (*p).(type) {
			case []byte:
				out[i] = string(v)
			case nil:
				out[i] = "NULL"
			default:
				out[i] = fmt.Sprintf("%v", v)
			}
		}
		fmt.Println(strings.Join(out, "\t"))
	}
}
