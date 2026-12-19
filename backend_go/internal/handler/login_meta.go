package handler

import (
	"context"
	"net"
	"strings"

	"stronex/backend/internal/geo"
)

type loginMeta struct {
	IP     string
	Negara string
	ISP    string
	Device string
}

func ambilLoginMeta(ctx context.Context, clientIP, userAgent string) loginMeta {
	ip := strings.TrimSpace(clientIP)
	if net.ParseIP(ip) == nil {
		ip = "Tidak diketahui"
	}
	info := geo.Default.Lookup(ctx, ip)
	return loginMeta{
		IP:     ip,
		Negara: info.Negara,
		ISP:    info.ISP,
		Device: ringkasPerangkat(userAgent),
	}
}

/** Ringkas User-Agent menjadi "Browser di OS" agar mudah dibaca di panel. */
func ringkasPerangkat(ua string) string {
	ua = strings.TrimSpace(ua)
	if ua == "" {
		return "Tidak diketahui"
	}
	lower := strings.ToLower(ua)

	osName := ""
	switch {
	case strings.Contains(lower, "iphone"):
		osName = "iPhone"
	case strings.Contains(lower, "ipad"):
		osName = "iPad"
	case strings.Contains(lower, "android"):
		osName = "Android"
	case strings.Contains(lower, "cros"):
		osName = "ChromeOS"
	case strings.Contains(lower, "windows"):
		osName = "Windows"
	case strings.Contains(lower, "macintosh"), strings.Contains(lower, "mac os x"):
		osName = "macOS"
	case strings.Contains(lower, "linux"):
		osName = "Linux"
	}

	browser := ""
	switch {
	case strings.Contains(lower, "edg/"), strings.Contains(lower, "edga/"),
		strings.Contains(lower, "edgios/"), strings.Contains(lower, "edge/"):
		browser = "Edge"
	case strings.Contains(lower, "opr/"), strings.Contains(lower, "opera"):
		browser = "Opera"
	case strings.Contains(lower, "chrome/"), strings.Contains(lower, "crios/"):
		browser = "Chrome"
	case strings.Contains(lower, "firefox/"), strings.Contains(lower, "fxios/"):
		browser = "Firefox"
	case strings.Contains(lower, "safari/"):
		browser = "Safari"
	case strings.HasPrefix(lower, "curl/"):
		browser = "curl"
	case strings.HasPrefix(lower, "wget/"):
		browser = "Wget"
	case strings.HasPrefix(lower, "postmanruntime/"):
		browser = "Postman"
	}

	switch {
	case browser == "" && osName == "":
		return "Tidak diketahui"
	case browser == "":
		return osName
	case osName == "":
		return browser
	default:
		return browser + " di " + osName
	}
}
