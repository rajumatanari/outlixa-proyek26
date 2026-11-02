package handler

import (
	"io"
	"mime/multipart"
	"os"
	"path"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

/* Upload (port lib/upload.ts).
   Folder root `upload_data/` DI LUAR public/; DB simpan path relatif
   "barang/1-BRG-0001-1724300000.jpg" → dilayani via /api/file/**. */

const ekstensiDiizinkan = "jpg|jpeg|png|webp|pdf"

// extAman: ekstensi file harus salah satu whitelist.
func extAman(namaFile string) string {
	arr := strings.Split(namaFile, ".")
	ext := strings.ToLower(arr[len(arr)-1])
	for _, e := range []string{"jpg", "jpeg", "png", "webp", "pdf"} {
		if ext == e {
			return ext
		}
	}
	return ""
}

// mimeFile: Content-Type dari ekstensi.
func mimeFile(ext string) string {
	switch strings.ToLower(ext) {
	case "jpg", "jpeg":
		return "image/jpeg"
	case "png":
		return "image/png"
	case "webp":
		return "image/webp"
	case "gif":
		return "image/gif"
	case "pdf":
		return "application/pdf"
	default:
		return "application/octet-stream"
	}
}

// pathAman: anti path-traversal — resolve & harus di dalam ROOT_UPLOAD.
func (h *Handler) pathAman(relatif string) string {
	root := h.Cfg.UploadPathRes
	target, err := filepath.Abs(filepath.Join(root, relatif))
	if err != nil {
		return ""
	}
	rootAbs, err := filepath.Abs(root)
	if err != nil {
		return ""
	}
	if !strings.HasPrefix(target, rootAbs+string(os.PathSeparator)) {
		return ""
	}
	return target
}

// simpanFileUpload: tulis file multipart → upload_data/<folder>/<nama>-<ts>.<ext>.
// Return path relatif utk DB; "" bila tidak valid.
func (h *Handler) simpanFileUpload(subFolder string, file *multipart.FileHeader, namaDasar string) (string, error) {
	ext := extAman(file.Filename)
	if ext == "" {
		return "", nil
	}
	if file.Size > h.Cfg.MaxUploadSize {
		return "", nil
	}
	if strings.Contains(subFolder, "..") || strings.HasPrefix(subFolder, "/") {
		return "", nil
	}

	src, err := file.Open()
	if err != nil {
		return "", err
	}
	defer src.Close()

	dir := path.Join(h.Cfg.UploadPathRes, subFolder)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", err
	}

	// namaDasar identical replace(/[^a-zA-Z0-9-_]/g, "")
	var b strings.Builder
	for _, r := range namaDasar {
		if (r >= 'a' && r <= 'z') || (r >= 'A' && r <= 'Z') || (r >= '0' && r <= '9') || r == '-' || r == '_' {
			b.WriteRune(r)
		}
	}
	nama := b.String() + "-" + strconv.FormatInt(time.Now().UnixMilli(), 10) + "." + ext
	target := path.Join(dir, nama)

	dst, err := os.Create(target)
	if err != nil {
		return "", err
	}
	defer dst.Close()
	if _, err := io.Copy(dst, src); err != nil {
		return "", err
	}
	return subFolder + "/" + nama, nil
}
