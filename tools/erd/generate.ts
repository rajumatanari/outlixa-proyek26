/**
 * Generator ERD Outlixa — membaca skema asli dari information_schema (TSV hasil dump),
 * lalu menulis HTML (SVG per halaman A3 landscape) siap cetak jadi PDF via browser headless.
 *
 * Pemakaian:  bun tools/erd/generate.ts
 * Masukan   : %TEMP%\erd_kolom.tsv, %TEMP%\erd_fk.tsv  (dibuat lewat mysql.exe)
 * Keluaran  : docs/erd-outlixa.html
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { spawnSync } from "node:child_process";

const TEMP = process.env.TEMP ?? "C:\\Users\\user\\AppData\\Local\\Temp";
const OUT_HTML = join(process.cwd(), "docs", "erd-outlixa.html");
const MYSQL = "C:/xampp/mysql/bin/mysql.exe";

interface Kolom {
  tabel: string;
  nama: string;
  key: string; // PRI | UNI | MUL |
  tipe: string;
  nullable: string; // YES | NO
}
interface Fk {
  tabel: string;
  kolom: string;
  refTabel: string;
  refKolom: string;
}

/* ---------- 1. jika TSV tak ada, regen langsung lewat mysql.exe ---------- */
function mysqlQuery(sql: string): string {
  const cmd = spawnSync(MYSQL, ["-uroot", "-N", "-B", "-e", sql], { encoding: "utf8" });
  if (cmd.status !== 0) throw new Error(`mysql gagal: ${cmd.stderr}`);
  return cmd.stdout;
}

const sqlKolom =
  "SELECT TABLE_NAME, COLUMN_NAME, COLUMN_KEY, COLUMN_TYPE, IS_NULLABLE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='outlixa_pos_online' ORDER BY TABLE_NAME, ORDINAL_POSITION";
const sqlFk =
  "SELECT TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA='outlixa_pos_online' AND REFERENCED_TABLE_NAME IS NOT NULL ORDER BY TABLE_NAME, COLUMN_NAME";

const mentah = mysqlQuery(sqlKolom);
const mentahFk = mysqlQuery(sqlFk);
writeFileSync(join(TEMP, "erd_kolom.tsv"), mentah);
writeFileSync(join(TEMP, "erd_fk.tsv"), mentahFk);

const kolomPerTabel = new Map<string, Kolom[]>();
for (const baris of mentah.split("\n")) {
  const f = baris.split("\t");
  if (f.length < 5) continue;
  const k: Kolom = { tabel: f[0], nama: f[1], key: f[2].trim(), tipe: f[3].trim(), nullable: f[4].trim() };
  if (!kolomPerTabel.has(k.tabel)) kolomPerTabel.set(k.tabel, []);
  kolomPerTabel.get(k.tabel)!.push(k);
}
const fks: Fk[] = [];
for (const baris of mentahFk.split("\n")) {
  const f = baris.split("\t");
  if (f.length < 4) continue;
  fks.push({ tabel: f[0], kolom: f[1], refTabel: f[2], refKolom: f[3] });
}

/* ---------- 2. definisi halaman (posisi & relasi) ---------- */
interface Entitas {
  id: string;
  x: number;
  w: number;
  kolom?: string[]; // tampilkan subset/urutan khusus; kosong = semua
  hide?: string[]; // sembunyikan (audit) -> diringkas 1 baris "(kolom audit: …)"
}
interface Koneksi {
  dari: string;
  ke: string;
  keKolom: string; // kolom target utk anchor
  sisi: "kiri" | "kanan";
  jenis: "fk" | "logis" | "megah";
  label: string;
}
interface Halaman {
  judul: string;
  subjudul: string;
  kolomX: number[];
  entData: { ent: Entitas; colIdx: number }[];
  conns: Koneksi[];
  catatan?: string;
}

const gapY = 42;
const RED = "#b91c1c";
const BLUE = "#1d4ed8";
const GRAY = "#64748b";

function dv(label: string, colExact: number, ent: Entitas, kolIdx: number): Halaman {
  void label;
  void ent;
  void kolIdx;
  return {
    judul: label,
    subjudul: "",
    kolomX: [48, colExact],
    entData: [],
    conns: [],
  };
}
void dv;

const nalihAudit = new Set([
  "tgl_wkt_simpan",
  "tgl_wkt_ubah",
  "tgl_waktu_input",
  "tgl_wkt_input",
  "nama_pengguna",
]);

const hal1: Halaman = {
  judul: "Halaman 1 — Domain SaaS (Panel Pengelola Platform)",
  subjudul: "Paket · Langganan · Invoice · Toko · Menu · Log",
  kolomX: [46, 610, 1160],
  entData: [
    { ent: { id: "saas_toko", x: 46, w: 350 }, colIdx: 0 },
    { ent: { id: "saas_paket", x: 46, w: 350 }, colIdx: 0 },
    { ent: { id: "saas_rekening", x: 46, w: 350 }, colIdx: 0 },
    { ent: { id: "saas_langganan", x: 610, w: 360 }, colIdx: 1 },
    { ent: { id: "saas_invoice", x: 610, w: 380 }, colIdx: 1 },
    { ent: { id: "saas_admin_platform", x: 610, w: 360 }, colIdx: 1 },
    { ent: { id: "saas_log_aktivitas", x: 610, w: 380 }, colIdx: 1 },
    { ent: { id: "saas_menu", x: 1160, w: 350 }, colIdx: 2 },
  ],
  conns: [
    { dari: "saas_paket", ke: "saas_langganan", keKolom: "id_paket", sisi: "kanan", jenis: "fk", label: "1 : N — paket yang dipilih toko" },
    { dari: "saas_toko", ke: "saas_langganan", keKolom: "id_toko", sisi: "kanan", jenis: "fk", label: "1 : N — riwayat langganan toko" },
    { dari: "saas_toko", ke: "saas_invoice", keKolom: "id_toko", sisi: "kanan", jenis: "fk", label: "1 : N — tagihan bulanan" },
    { dari: "saas_langganan", ke: "saas_invoice", keKolom: "id_langganan", sisi: "kanan", jenis: "fk", label: "1 : N — invoice untuk periode" },
    { dari: "saas_admin_platform", ke: "saas_invoice", keKolom: "diverifikasi_oleh", sisi: "kanan", jenis: "fk", label: "1 : N — memverifikasi pembayaran" },
    { dari: "saas_toko", ke: "saas_log_aktivitas", keKolom: "id_toko", sisi: "kanan", jenis: "logis", label: "0..N — log (bisa nol)" },
  ],
};

const hal2: Halaman = {
  judul: "Halaman 2 — Domain POS: Master & Pengguna",
  subjudul: "Semua tabel POS milik satu toko (kolom id_toko → saas_toko.id, FK asli di barang & grup)",
  kolomX: [46, 590, 1120],
  entData: [
    { ent: { id: "outlixa_identitas", x: 46, w: 330 }, colIdx: 0 },
    { ent: { id: "outlixa_pengguna", x: 46, w: 330 }, colIdx: 0 },
    { ent: { id: "outlixa_grup_pengguna", x: 46, w: 330 }, colIdx: 0 },
    { ent: { id: "outlixa_pengguna_hak_akses", x: 590, w: 360 }, colIdx: 1 },
    { ent: { id: "outlixa_grup_pengguna_hak_akses", x: 590, w: 380 }, colIdx: 1 },
    { ent: { id: "outlixa_kategori_barang", x: 590, w: 330 }, colIdx: 1 },
    { ent: { id: "outlixa_satuan", x: 590, w: 330 }, colIdx: 1 },
    { ent: { id: "outlixa_barang", x: 1120, w: 360 }, colIdx: 2 },
    { ent: { id: "outlixa_harga", x: 1120, w: 340 }, colIdx: 2 },
    { ent: { id: "outlixa_harga_temp", x: 1120, w: 350 }, colIdx: 2 },
    { ent: { id: "outlixa_histori_harga", x: 1120, w: 360 }, colIdx: 2 },
  ],
  conns: [
    { dari: "outlixa_pengguna", ke: "outlixa_pengguna_hak_akses", keKolom: "id_pengguna", sisi: "kanan", jenis: "fk", label: "1 : N — izin tambahan per user" },
    { dari: "outlixa_pengguna", ke: "outlixa_grup_pengguna", keKolom: "nama_grup", sisi: "kanan", jenis: "logis", label: "N : 1 — via kolom teks `grup` (bukan id)" },
    { dari: "outlixa_grup_pengguna", ke: "outlixa_grup_pengguna_hak_akses", keKolom: "id_grup", sisi: "kanan", jenis: "fk", label: "1 : N — hak akses grup" },
    { dari: "outlixa_kategori_barang", ke: "outlixa_barang", keKolom: "kd_kategori_barang", sisi: "kanan", jenis: "fk", label: "1 : N — barang dalam kategori" },
    { dari: "outlixa_satuan", ke: "outlixa_barang", keKolom: "kd_satuan", sisi: "kanan", jenis: "fk", label: "1 : N — satuan barang" },
    { dari: "outlixa_barang", ke: "outlixa_harga", keKolom: "id_barang", sisi: "kiri", jenis: "fk", label: "1 : 1 — harga aktif per barang" },
    { dari: "outlixa_barang", ke: "outlixa_harga_temp", keKolom: "id_barang", sisi: "kiri", jenis: "logis", label: "1 : N — antrean ubah harga" },
    { dari: "outlixa_barang", ke: "outlixa_histori_harga", keKolom: "id_barang", sisi: "kiri", jenis: "logis", label: "1 : N — riwayat harga" },
  ],
};

const hal3: Halaman = {
  judul: "Halaman 3 — Domain POS: Transaksi, Stok & Log Cetak",
  subjudul: "Penjualan · Pembelian · Penyetokkan · Riwayat cetak struk/laporan",
  kolomX: [46, 560, 1040, 1330],
  entData: [
    { ent: { id: "outlixa_barang", x: 46, w: 330, kolom: ["id", "id_toko", "kd_barang", "nama_barang", "stok"] }, colIdx: 0 },
    { ent: { id: "outlixa_supplier", x: 46, w: 330 }, colIdx: 0 },
    { ent: { id: "outlixa_pembelian", x: 46, w: 330 }, colIdx: 0 },
    { ent: { id: "outlixa_penyetokkan", x: 46, w: 330 }, colIdx: 0 },
    { ent: { id: "outlixa_pembelian_detail", x: 560, w: 340 }, colIdx: 1 },
    { ent: { id: "outlixa_penyetokkan_detail", x: 560, w: 340 }, colIdx: 1 },
    { ent: { id: "outlixa_penjualan", x: 1030, w: 280 }, colIdx: 2 },
    { ent: { id: "outlixa_penjualan_detail", x: 1030, w: 280 }, colIdx: 2 },
    { ent: { id: "outlixa_historiprint_pemasukan", x: 1326, w: 244 }, colIdx: 3 },
    { ent: { id: "outlixa_historiprint_pengeluaran", x: 1326, w: 244 }, colIdx: 3 },
    { ent: { id: "outlixa_historiprint_gantishift", x: 1326, w: 244 }, colIdx: 3 },
  ],
  conns: [
    { dari: "outlixa_supplier", ke: "outlixa_pembelian", keKolom: "id_suplier", sisi: "kanan", jenis: "fk", label: "1 : N — transaksi beli supplier" },
    { dari: "outlixa_pembelian", ke: "outlixa_pembelian_detail", keKolom: "id_pembelian", sisi: "kanan", jenis: "logis", label: "1 : N — rincian item beli" },
    { dari: "outlixa_barang", ke: "outlixa_pembelian_detail", keKolom: "id_barang", sisi: "kanan", jenis: "logis", label: "1 : N — barang yang dibeli" },
    { dari: "outlixa_penyetokkan", ke: "outlixa_penyetokkan_detail", keKolom: "id_penyetokkan", sisi: "kanan", jenis: "logis", label: "1 : N — barang dilepas" },
    { dari: "outlixa_barang", ke: "outlixa_penyetokkan_detail", keKolom: "id_barang", sisi: "kanan", jenis: "logis", label: "1 : N — tambah stok" },
    { dari: "outlixa_penjualan", ke: "outlixa_penjualan_detail", keKolom: "id_penjualan", sisi: "kanan", jenis: "logis", label: "1 : N — rincian item jual" },
    { dari: "outlixa_barang", ke: "outlixa_penjualan_detail", keKolom: "id_barang", sisi: "kanan", jenis: "logis", label: "1 : N — barang terjual" },
  ],
};
const pages: Halaman[] = [hal1, hal2, hal3];

/* ---------- 3. perhitungan geometri ---------- */
interface Kotak {
  ent: Entitas;
  nilai: Kolom[];
  tinggi: number;
  y: number;
}
const PH = 1118; // tinggi area A3 landscape (px, ~297mm)
const PW = 1560;
const REDUKSI_TIPE: [RegExp, string][] = [
  [/^bigint\(\d+\)$/, "bigint"],
  [/^int\(\d+\)$/, "int"],
  [/^tinyint\(\d+\)$/, "tinyint"],
  [/^varchar\((\d+)\)$/, "varchar($1)"],
];

function typeShort(tipe: string): string {
  for (const [re, rep] of REDUKSI_TIPE) if (re.test(tipe)) return tipe.replace(re, rep);
  const m = tipe.match(/^enum\((.+)\)$/);
  if (m) return "enum " + m[1].split(",").map((s) => s.trim().replace(/^'|'$/g, "")).join(" | ");
  return tipe;
}

function tinggiBox(koloms: Kolom[]): number {
  return 34 + koloms.length * 16 + 8;
}

const bingkai = new Map<string, Kotak>();
for (const hal of pages) {
  const tinggiKolom = new Array(hal.kolomX.length).fill(64);
  for (const { ent, colIdx } of hal.entData) {
    const sebangun = kolomPerTabel.get(ent.id)!;
    const disembunyikan = ent.hide ?? [];
    let nil: Kolom[];
    if (ent.kolom) {
      // subset eksplisit (urutan mengikuti daftar) — dipakai utk kotak ringkas antar-hal.
      nil = sebangun.filter((k) => ent.kolom!.includes(k.nama));
    } else {
      nil = [];
      const audit: string[] = [];
      for (const k of sebangun) {
        if (disembunyikan.includes(k.nama) || nalihAudit.has(k.nama)) {
          audit.push(k.nama);
          continue;
        }
        nil.push(k);
      }
    }
    const kb: Kotak = { ent, nilai: nil, tinggi: tinggiBox(nil), y: tinggiKolom[colIdx] };
    tinggiKolom[colIdx] += kb.tinggi + gapY;
    bingkai.set(`${hal.judul}#${ent.id}`, kb);
  }
  for (let i = 0; i < hal.kolomX.length; i++)
    if (tinggiKolom[i] > PH - 24)
      throw new Error(`Halaman "${hal.judul}" kolom lebih dari ${i} (${tinggiKolom[i]}px > ${PH - 24}px)`);
}

function txtEsc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderEntitas(hal: Halaman, k: Kotak): string {
  const x = k.ent.x;
  const y = k.y;
  const w = k.ent.w;
  const bagian: string[] = [];
  // header
  bagian.push(
    `<rect x="${x}" y="${y}" width="${w}" height="${k.tinggi}" rx="12" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4"/>`,
  );
  bagian.push(
    `<path d="M${x} ${y + 30} H${x + w}" stroke="#94a3b8" stroke-width="1"/><rect x="${x}" y="${y}" width="${w}" height="30" rx="12" fill="#f1f5f9"/><rect x="${x}" y="${y + 22}" width="${w}" height="8" fill="#f1f5f9"/>`,
  );
  const ping = kolomPerTabel.get(k.ent.id)!.length;
  const badge = k.ent.kolom ? `${k.nilai.length}/${ping} kolom (ringkas)` : `${ping} kolom`;
  const judulFont = k.ent.id.length > 22 ? 11 : 13.5;
  bagian.push(
    `<text x="${x + 14}" y="${y + 20}" font-size="${judulFont}" font-weight="700" fill="#0f172a">${txtEsc(k.ent.id)}</text>`,
    `<text x="${x + w - 12}" y="${y + 20}" font-size="10.5" text-anchor="end" fill="#94a3b8">${badge}</text>`,
  );
  // baris kolom
  let yy = y + 30 + 16;
  for (const n of k.nilai) {
    const fkAda = fks.some((f) => f.tabel === k.ent.id && f.kolom === n.nama);
    let chip = "";
    if (n.key.includes("PRI")) chip = `<tspan font-size="8" font-weight="800" fill="#9a3412">PK</tspan><tspan> </tspan>`;
    else if (fkAda || n.key.includes("MUL")) chip = `<tspan font-size="8" font-weight="800" fill="${BLUE}">FK</tspan><tspan> </tspan>`;
    else if (n.key.includes("UNI")) chip = `<tspan font-size="8" font-weight="800" fill="#6d28d9">UQ</tspan><tspan> </tspan>`;
    const teks = `${chip}<tspan font-size="10.5" fill="#334155" font-weight="${n.key.includes("PRI") ? "700" : "400"}">${txtEsc(n.nama)}</tspan><tspan font-size="9.5" fill="#94a3b8" dx="4">${txtEsc(typeShort(n.tipe))}</tspan>`;
    bagian.push(`<text x="${x + 12}" y="${yy}" font-family="monospace">${teks}</text>`);
    yy += 16;
  }
  return bagian.join("\n");
}

function anchor(k: Kotak, kolom: string | null, sisi: "kiri" | "kanan"): [number, number] {
  const x = sisi === "kanan" ? k.ent.x + k.ent.w : k.ent.x;
  let idxY = k.nilai.findIndex((n) => n.nama === kolom);
  if (idxY < 0) idxY = Math.floor(k.nilai.length / 2);
  return [x, k.y + 34 + idxY * 16 + 4];
}

function renderKoneksi(k: Koneksi, kotakDari: Kotak, kotakKe: Kotak): string {
  const warna = k.jenis === "fk" ? BLUE : k.jenis === "logis" ? GRAY : RED;
  const stl =
    `stroke="${warna}" fill="none" stroke-width="${k.jenis === "fk" ? 1.7 : 1.3}"` +
    (k.jenis === "logis" ? ' stroke-dasharray="5 3"' : "") + ' marker-end="url(#panah)"';
  // kotak di kolom/posisi-x yang sama -> rute vertikal (keluar bawah, masuk atas)
  if (Math.abs(kotakDari.ent.x - kotakKe.ent.x) < 14) {
    const x1 = kotakDari.ent.x + kotakDari.ent.w / 2;
    const y1 = kotakDari.y + kotakDari.tinggi;
    const x2 = kotakKe.ent.x + kotakKe.ent.w / 2;
    const y2 = kotakKe.y - 4;
    const mid = (y1 + y2) / 2;
    return (
      `<path d="M${x1} ${y1} C ${x1} ${mid}, ${x2} ${mid}, ${x2} ${y2}" ${stl}/>` +
      `<text x="${x1 + 10}" y="${mid}" font-size="9.5" fill="${warna}" stroke="#ffffff" stroke-width="3" paint-order="stroke">${txtEsc(k.label)}</text>`
    );
  }
  const [x1, y1] = anchor(kotakDari, null, k.sisi);
  const [x2, y2] = anchor(kotakKe, k.keKolom, k.sisi === "kanan" ? "kiri" : "kanan");
  const dx = Math.max(60, Math.abs(x2 - x1) * 0.45);
  const cx1 = k.sisi === "kanan" ? x1 + dx : x1 - dx;
  const cx2 = k.sisi === "kanan" ? x2 - dx : x2 + dx;
  const d = `M${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`;
  const mx = (x1 + cx1 + cx2 + cx2 + x2) / 5;
  const my = (y1 + y1 + y2 + y2 + y2) / 5;
  return (
    `<path d="${d}" ${stl}/>` +
    `<text x="${mx}" y="${my - 5}" font-size="9.5" fill="${warna}" text-anchor="middle" stroke="#ffffff" stroke-width="3" paint-order="stroke">${txtEsc(k.label)}</text>`
  );
}

/* ---------- 4. susun HTML ---------- */
const HEAD = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>ERD Outlixa POS SaaS</title>
<style>
  @page { size: 420mm 297mm; margin: 0; }
  html, body { margin: 0; padding: 0; background: #f8fafc; }
  .hal { width: 1587px; height: 1120px; box-sizing: border-box; padding: 20px 14px; page-break-after: always; position: relative; background: #f8fafc; }
  .hal.terakhir { page-break-after: auto; }
  h1 { font-family: system-ui, sans-serif; font-size: 22px; margin: 0 0 2px; color: #0f172a; }
  .sub { font-family: system-ui; font-size: 12px; color: #64748b; margin: 0 0 10px 2px; }
  .legenda { position: absolute; top: 18px; right: 20px; font: 11px/1.7 system-ui; color: #334155; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 8px 12px; }
  svg text, svg tspan { font-family: system-ui, "Segoe UI", sans-serif; }
</style></head><body>`;

const LEGENDA = `<div class="legenda">
<b>Legenda</b><br><span style="color:#9a3412;font-weight:700">PK</span> primary key · <span style="color:#1d4ed8;font-weight:700">FK</span> foreign key · <span style="color:#6d28d9;font-weight:700">UQ</span> unique<br>
<span style="color:#1d4ed8;font-weight:700;">—— (biru)</span> FK asli InnoDB · <span style="color:#64748b;font-weight:600;">- - - (abu)</span> relasi logis (ditopang aplikasi, tanpa FK tabel)<br>
Semua tabel POS (outlixa_*) membawa kolom <b>id_toko</b> — pemiliknya saas_toko.
</div>`;

let html = HEAD;
for (let pi = 0; pi < pages.length; pi++) {
  const hal = pages[pi];
  const terakhir = pi === pages.length - 1 ? " terakhir" : "";
  const svg: string[] = [];
  svg.push(`<defs><marker id="panah" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><path d="M0 0 L9 3.5 L0 7 Z" fill="#64748b"/></marker></defs>`);
  // ekor semua konek dulu (di bawah kotak)
  for (const k of hal.conns) {
    const kotakDari = bingkai.get(`${hal.judul}#${k.dari}`);
    const kotakKe = bingkai.get(`${hal.judul}#${k.ke}`);
    if (!kotakDari || !kotakKe) throw new Error(`koneksi menunjuk tabel yg tidak di halaman: ${k.dari}->${k.ke}`);
    svg.push(renderKoneksi(k, kotakDari, kotakKe));
  }
  for (const { ent } of hal.entData) svg.push(renderEntitas(hal, bingkai.get(`${hal.judul}#${ent.id}`)!));
  html += `<div class="hal${terakhir}"><h1>${txtEsc(hal.judul)}</h1><p class="sub">${txtEsc(hal.subjudul)}</p>${LEGENDA}<svg width="1587" height="1000" viewBox="0 0 1587 1000">${svg.join("\n")}</svg></div>`;
}
html += `</body></html>`;

mkdirSync(dirname(OUT_HTML), { recursive: true });
writeFileSync(OUT_HTML, html);
// per-halaman utk screenshot verification: pisahkan tiap <div class="hal">…</div> lalu bungkus ulang.
const bagianArr = html
  .slice(HEAD.length)
  .split(/(?=<div class="hal">)/)
  .map((s) => HEAD + s.replace(/<\/div>$/, "</div>\n</body></html>"));
for (let i = 0; i < bagianArr.length; i++) {
  writeFileSync(join(process.cwd(), "docs", `erd-hal-${i + 1}.html`), bagianArr[i]);
}
console.log(`OK -> ${OUT_HTML} (+ docs/erd-hal-{1..${pages.length}}.html)`);
