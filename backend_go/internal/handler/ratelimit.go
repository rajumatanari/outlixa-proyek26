package handler

import (
	"net/http"
	"strconv"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

type rateLimiter struct {
	mu       sync.Mutex
	batas    int
	jendela  time.Duration
	catatan  map[string][]time.Time
	terakhir time.Time
}

func newRateLimiter(batas int, jendela time.Duration) *rateLimiter {
	return &rateLimiter{batas: batas, jendela: jendela, catatan: map[string][]time.Time{}}
}

func (r *rateLimiter) allow(kunci string, sekarang time.Time) (bool, time.Duration) {
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.catatan == nil {
		r.catatan = map[string][]time.Time{}
	}
	batasWaktu := sekarang.Add(-r.jendela)
	if sekarang.Sub(r.terakhir) > r.jendela {
		for k, jejak := range r.catatan {
			potong := 0
			for potong < len(jejak) && !jejak[potong].After(batasWaktu) {
				potong++
			}
			if potong == len(jejak) {
				delete(r.catatan, k)
			} else if potong > 0 {
				r.catatan[k] = jejak[potong:]
			}
		}
		r.terakhir = sekarang
	}
	jejak := r.catatan[kunci]
	potong := 0
	for potong < len(jejak) && !jejak[potong].After(batasWaktu) {
		potong++
	}
	if potong > 0 {
		jejak = jejak[potong:]
	}
	if len(jejak) >= r.batas {
		r.catatan[kunci] = jejak
		tunggu := jejak[0].Add(r.jendela).Sub(sekarang)
		if tunggu < time.Second {
			tunggu = time.Second
		}
		return false, tunggu
	}
	r.catatan[kunci] = append(jejak, sekarang)
	return true, 0
}

var (
	limitLoginIP        = newRateLimiter(30, 5*time.Minute)
	limitLoginEmail     = newRateLimiter(15, 5*time.Minute)
	limitPengelolaIP    = newRateLimiter(15, 15*time.Minute)
	limitPengelolaEmail = newRateLimiter(8, 15*time.Minute)
	limitRegisterIP     = newRateLimiter(10, 15*time.Minute)

	// Upload & baca file: batasi agar akun login tidak bisa mengisi disk /
	// membanjiri I/O server.
	limitUpload = newRateLimiter(20, 10*time.Minute)
	limitFile   = newRateLimiter(300, time.Minute)
)

func cekLimit(c *gin.Context, limiter *rateLimiter, kunci string) bool {
	if ok, tunggu := limiter.allow(kunci, time.Now()); !ok {
		detik := int(tunggu.Seconds() + 0.999)
		if detik < 1 {
			detik = 1
		}
		c.Header("Retry-After", strconv.Itoa(detik))
		c.JSON(http.StatusTooManyRequests, gin.H{
			"ok": false, "pesan": "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
		})
		return false
	}
	return true
}
