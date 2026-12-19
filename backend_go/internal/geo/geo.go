// Package geo: deteksi negara & ISP dari alamat IP publik via API gratis ipwho.is.
package geo

import (
	"context"
	"encoding/json"
	"net"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"
)

// Info: hasil deteksi lokasi jaringan. Nilai fallback "Tidak diketahui" agar
// login tidak pernah gagal hanya karena API eksternal bermasalah.
type Info struct {
	Negara string
	ISP    string
}

type cacheEntry struct {
	info    Info
	expires time.Time
}

type Client struct {
	baseURL    string
	httpClient *http.Client
	ttl        time.Duration
	mu         sync.Mutex
	cache      map[string]cacheEntry
	now        func() time.Time
}

const unknown = "Tidak diketahui"

func NewClient() *Client {
	return &Client{
		baseURL:    "https://ipwho.is",
		httpClient: &http.Client{Timeout: 3 * time.Second},
		ttl:        6 * time.Hour,
		cache:      map[string]cacheEntry{},
		now:        time.Now,
	}
}

// Default dipakai handler login; cache per IP mengurangi panggilan API gratis.
var Default = NewClient()

func (c *Client) Lookup(ctx context.Context, ip string) Info {
	unknownInfo := Info{Negara: unknown, ISP: unknown}
	alamat := net.ParseIP(strings.TrimSpace(ip))
	if alamat == nil {
		return unknownInfo
	}
	if !alamatPublik(alamat) {
		return Info{Negara: "Lokal", ISP: "Jaringan lokal"}
	}
	kunci := alamat.String()
	sekarang := c.now()
	if info, ok := c.dariCache(kunci, sekarang); ok {
		return info
	}

	hasil := c.panggilAPI(ctx, kunci)
	if hasil.Negara == unknown && hasil.ISP == unknown {
		return hasil
	}
	c.simpanCache(kunci, hasil, sekarang.Add(c.ttl))
	return hasil
}

func (c *Client) dariCache(ip string, sekarang time.Time) (Info, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	entri, ada := c.cache[ip]
	if !ada {
		return Info{}, false
	}
	if !entri.expires.After(sekarang) {
		delete(c.cache, ip)
		return Info{}, false
	}
	return entri.info, true
}

func (c *Client) simpanCache(ip string, info Info, expires time.Time) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if len(c.cache) >= 1000 {
		sekarang := c.now()
		for k, entri := range c.cache {
			if !entri.expires.After(sekarang) {
				delete(c.cache, k)
			}
		}
		if len(c.cache) >= 1000 {
			c.cache = map[string]cacheEntry{}
		}
	}
	c.cache[ip] = cacheEntry{info: info, expires: expires}
}

type responsIPWho struct {
	Success    bool   `json:"success"`
	Country    string `json:"country"`
	Connection struct {
		ISP string `json:"isp"`
		Org string `json:"org"`
	} `json:"connection"`
}

func (c *Client) panggilAPI(ctx context.Context, ip string) Info {
	unknownInfo := Info{Negara: unknown, ISP: unknown}
	urlAPI := strings.TrimRight(c.baseURL, "/") + "/" + url.PathEscape(ip) + "?fields=success,country,connection"
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, urlAPI, nil)
	if err != nil {
		return unknownInfo
	}
	client := c.httpClient
	if client == nil {
		client = &http.Client{Timeout: 3 * time.Second}
	}
	res, err := client.Do(req)
	if err != nil {
		return unknownInfo
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return unknownInfo
	}
	var data responsIPWho
	if err := json.NewDecoder(res.Body).Decode(&data); err != nil || !data.Success {
		return unknownInfo
	}
	negara := strings.TrimSpace(data.Country)
	if negara == "" {
		negara = unknown
	}
	isp := strings.TrimSpace(data.Connection.ISP)
	if isp == "" {
		isp = strings.TrimSpace(data.Connection.Org)
	}
	if isp == "" {
		isp = unknown
	}
	return Info{Negara: negara, ISP: isp}
}

func alamatPublik(ip net.IP) bool {
	if ip == nil || ip.IsLoopback() || ip.IsPrivate() || ip.IsUnspecified() ||
		ip.IsLinkLocalUnicast() || ip.IsLinkLocalMulticast() || ip.IsMulticast() {
		return false
	}
	if v4 := ip.To4(); v4 != nil && v4[0] == 100 && v4[1] >= 64 && v4[1] <= 127 {
		return false // CGNAT 100.64.0.0/10
	}
	return true
}
