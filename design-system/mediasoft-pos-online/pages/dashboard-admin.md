# Dashboard Admin Page Overrides

> **PROJECT:** MediaSoft POS Online
> **Generated:** 2026-08-22 07:14:55
> **Page Type:** Dashboard / Data View

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Only deviations from the Master are documented here. For all other rules, refer to the Master.

---

## Page-Specific Rules

### Layout Overrides

- **Max Width:** 1200px (standard)
- **Layout:** Full-width sections, centered content
- **Sections:** 1. Hero (product + live preview or status), 2. Key metrics/indicators, 3. How it works, 4. CTA (Start trial / Contact)

### Spacing Overrides

- No overrides — use Master spacing

### Typography Overrides

- No overrides — use Master typography

### Color Overrides

- **Strategy:** Dark or neutral. Status colors (green/amber/red). Data-dense but scannable.
- **⚠️ WAJIB DUAL-THEME:** Halaman admin WAJIB mendukung toggle **Terang + Gelap** (permintaan owner). Referensi palet dark: bg `#0B1220`, surface `#111C33`, teks `#E2E8F0` (kontras ≥4.5:1), secondary ≥3:1, border terlihat di kedua tema. Jangan hardcode warna — gunakan semantic tokens (`--color-background`, `--color-foreground`, dll) yang dipetakan per tema via Tailwind `dark:` class strategy.

### Component Overrides

- Avoid: Use arbitrary large z-index values

---

## Page-Specific Components

- No unique components for this page

---

## Recommendations

- Effects: Deal movement animations, metric updates, leaderboard ranking changes, gauge needle movements, status change highlights
- Layout: Define z-index scale system (10 20 30 50)
- CTA Placement: Primary CTA in nav + After metrics
