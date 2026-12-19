// Package timeutil: paritas waktu dengan sisi Node (mysql2 timezone "Z").
//
// Konvensi sistem (website/src/lib/db.ts):
//   - DATETIME disimpan sebagai UTC string "YYYY-MM-DD HH:MM:SS"
//   - Node membaca/nilai dengan era UTC lalu JSON → ISO "…000Z"
//   - Filter tanggal di Node memakai instant UTC murni (new Date("…T00:00:00Z"))
//   - "now WIB" di Node = moment.tz("Asia/Jakarta").toDate() → instant absolut
package timeutil

import (
	"database/sql/driver"
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

var (
	layoutDT    = "2006-01-02 15:04:05"
	layoutJSON  = "2006-01-02T15:04:05.000Z" // dipadankan dengan JSON.stringify(Date)
	wibDuration = 7 * time.Hour
)

// DT: kolom DATETIME nullable (sesuai drizzle datetime → Date | null).
// Menulis ke DB sebagai UTC string; membaca berbagai representasi driver.
type DT struct {
	time.Time
	Set bool
}

func NewDT(t time.Time) DT { return DT{Time: t.UTC(), Set: true} }

func NilDT() DT { return DT{} }

// NowUTC = moment.tz("Asia/Jakarta").toDate() → instant "sekarang".
func NowUTC() DT { return NewDT(time.Now()) }

func (d DT) Value() (driver.Value, error) {
	if !d.Set {
		return nil, nil
	}
	return d.Time.UTC().Format(layoutDT), nil
}

func (d *DT) Scan(v any) error {
	if v == nil {
		*d = DT{}
		return nil
	}
	switch x := v.(type) {
	case time.Time:
		*d = DT{Time: x.UTC(), Set: true}
	case []byte:
		return d.parse(string(x))
	case string:
		return d.parse(x)
	default:
		return fmt.Errorf("timeutil.DT: tidak bisa scan %T", v)
	}
	return nil
}

func (d *DT) parse(s string) error {
	s = strings.TrimSpace(s)
	if s == "" {
		*d = DT{}
		return nil
	}
	for _, l := range []string{layoutDT, "2006-01-02", "2006-01-02 15:04:05.999999"} {
		if t, err := time.Parse(l, s); err == nil {
			// DATE tanpa jam dianggap tengah malam UTC (setara loc=UTC).
			*d = DT{Time: t.UTC(), Set: true}
			return nil
		}
	}
	return fmt.Errorf("timeutil.DT: format waktu tak dikenal %q", s)
}

// MarshalJSON: "2026-11-01T06:00:00.000Z" | null — persis keluaran Node.
func (d DT) MarshalJSON() ([]byte, error) {
	if !d.Set {
		return []byte("null"), nil
	}
	ts := `"` + d.Time.UTC().Format(layoutJSON) + `"`
	return []byte(ts), nil
}

func (d *DT) UnmarshalJSON(b []byte) error {
	var s *string
	if err := json.Unmarshal(b, &s); err != nil {
		return err
	}
	if s == nil || *s == "" {
		*d = DT{}
		return nil
	}
	t, err := time.Parse(time.RFC3339, *s)
	if err != nil {
		return err
	}
	*d = DT{Time: t.UTC(), Set: true}
	return nil
}

// DATE: kolom DATE (drizzle mode:"string") — "YYYY-MM-DD" polos di JSON & DB.
type DATE string

func (d *DATE) Scan(v any) error {
	switch x := v.(type) {
	case nil:
		*d = ""
	case time.Time:
		*d = DATE(x.UTC().Format("2006-01-02"))
	case []byte:
		if len(x) >= 10 {
			*d = DATE(x[:10])
		} else {
			*d = DATE(x)
		}
	case string:
		if len(x) >= 10 {
			*d = DATE(x[:10])
		} else {
			*d = DATE(x)
		}
	default:
		return fmt.Errorf("timeutil.DATE: tidak bisa scan %T", v)
	}
	return nil
}

func (d DATE) Value() (driver.Value, error) { return string(d), nil }

func (d DATE) MarshalJSON() ([]byte, error) {
	b, _ := json.Marshal(string(d))
	return b, nil
}

/* ---------- Sekmen semesta WIB (kolom pseudo UTC+7) ---------- */

// ShiftWIB: instant sekarang digeser +7 jam, jam-nya jadi "jam WIB".
func ShiftWIB(t time.Time) time.Time { return t.UTC().Add(wibDuration) }

// ISODate(dari instant instan) → "YYYY-MM-DD" kalender WIB.
func WibDateString(t time.Time) string { return ShiftWIB(t).Format("2006-01-02") }

// YYMM periode WIB berjalan (kode-generator).
func WibYYMM(t time.Time) string { return ShiftWIB(t).Format("0601") }

func WibYYYYMM(t time.Time) string { return ShiftWIB(t).Format("2006-01") }

// StartOfWibDay → instant awal hari (00.00 WIB) sebagai UTC.
func StartOfWibDay(t time.Time) time.Time {
	y, m, d := ShiftWIB(t).Date()
	return time.Date(y, m, d, 0, 0, 0, 0, time.UTC).Add(-wibDuration)
}

// EndOfWibDay → instant akhir hari (23:59:59 WIB) sebagai UTC.
func EndOfWibDay(t time.Time) time.Time {
	return StartOfWibDay(t).Add(23*time.Hour + 59*time.Minute + 59*time.Second)
}

// StartOfWibMonth → instant tanggal 1 jam 00.00 WIB (UTC absolute).
func StartOfWibMonth(t time.Time) time.Time {
	y, m, _ := ShiftWIB(t).Date()
	return time.Date(y, m, 1, 0, 0, 0, 0, time.UTC).Add(-wibDuration)
}

// StartOfWibMonthMinus: instant awal bulan WIB n bulan lalu (untuk tren 12 bulan).
func StartOfWibMonthMinus(t time.Time, n int) time.Time {
	y, m, _ := ShiftWIB(t).AddDate(0, -n, 0).Date()
	return time.Date(y, m, 1, 0, 0, 0, 0, time.UTC).Add(-wibDuration)
}

// StartOfWibYear / EndOfWibYear: batas tahun WIB (instant UTC).
func StartOfWibYear(t time.Time) time.Time {
	y, _, _ := ShiftWIB(t).Date()
	return time.Date(y, 1, 1, 0, 0, 0, 0, time.UTC).Add(-wibDuration)
}

func EndOfWibYear(t time.Time) time.Time {
	y, _, _ := ShiftWIB(t).Date()
	return time.Date(y+1, 1, 1, 0, 0, 0, 0, time.UTC).Add(-wibDuration).Add(-time.Second)
}

// EndOfWibDayMonthly: akhir bulan WIB — setara moment.endOf("month").
func EndOfWibDayMonthly(t time.Time) time.Time {
	y, m, _ := ShiftWIB(t).Date()
	next := time.Date(y, m, 1, 0, 0, 0, 0, time.UTC).AddDate(0, 1, 0)
	return next.Add(-wibDuration).Add(-time.Second)
}

// WibOffset: durasi geser pseudo-WIB (+7 jam).
func WibOffset() time.Duration { return wibDuration }

// EnglishMonths = format moment "MMM" (Jan dst) — label tidak dilokalisasi.
var EnglishMonths = []string{
	"Jan", "Feb", "Mar", "Apr", "May", "Jun",
	"Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
}

// MonthLabel: "MMM" dari tahun-bulan 1-based.
func MonthLabel(y int, m time.Month) string {
	return EnglishMonths[int(m)-1]
}

// FormatWibDDMMYYYYHHmm: format "DD/MM/YYYY HH:mm" (laporan dibuatPada).
func FormatWibDDMMYYYYHHmm(t time.Time) string {
	return ShiftWIB(t).Format("02/01/2006 15:04")
}

// ParseUTCDay: new Date("2026-11-01T00:00:00Z") ekuivalen (filter tanggal API).
func ParseUTCDayStart(s string) (time.Time, error) {
	return time.Parse(time.RFC3339, s+"T00:00:00Z")
}

func ParseUTCDayEnd(s string) (time.Time, error) {
	return time.Parse(time.RFC3339, s+"T23:59:59Z")
}
