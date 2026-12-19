# Backup Skill OpenCode Global

Backup dari skill OpenCode yang terinstal global di mesin ini:
`~/.config/opencode/skills/` (Windows: `%USERPROFILE%\.config\opencode\skills`)

Folder `skills/` di root repo ini **sengaja bukan** lokasi discovery OpenCode
(`.opencode/skills/` itu yang di-scan), jadi menaruhnya di sini tidak akan
men-shadow skill global — murni backup + versioning.

## Isi

| Skill | Sumber | Fungsi | Tanggal instal |
|---|---|---|---|
| `caveman/` | github.com/JuliusBrussee/caveman | Gaya bicara singkat, hemat token | 2026-10-17 |
| `ponytail/` | github.com/DietrichGebert/ponytail | "Lazy senior dev", kode minimal (YAGNI) | 2026-10-17 |
| `impeccable/` | github.com/pbakaus/impeccable | Skill desain frontend anti "AI slop" | 2026-10-17 |
| `ui-ux-pro-max/` | github.com/nextlevelbuilder/ui-ux-pro-max-skill | Design intelligence UI/UX (data CSV + scripts) | 2026-10-17 |

## Restore

Copy folder yang dibutuhkan kembali ke lokasi global:

```powershell
Copy-Item -Recurse -Force ".\skills\<nama-skill>" "$env:USERPROFILE\.config\opencode\skills\<nama-skill>"
```

Lalu restart OpenCode.

## Catatan headroom (bukan skill markdown)

**headroom** (`github.com/headroomlabs-ai/headroom`, paket `headroom-ai`) adalah
tool kompresi token, bukan skill berbasis `SKILL.md`, jadi tidak ada di folder ini:

- CLI global: `uv tool install --python 3.13 "headroom-ai[all]"` → `~/.local/bin/headroom.exe`
- Service persisten: `headroom install apply --providers manual --target opencode`
  (fallback Task Scheduler `headroom-default-health`, proxy di `127.0.0.1:8787`)
- MCP: `headroom mcp install --agent opencode` → menulis entry `mcp.headroom`
  ke `%USERPROFILE%\.config\opencode\opencode.json`
- Health check: `http://127.0.0.1:8787/readyz`
