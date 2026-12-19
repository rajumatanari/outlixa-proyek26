"use client";

import { useMemo } from "react";
import { formatWib, tanggalWib } from "@/lib/format";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";

interface LogRow {
  id: number;
  idToko: number | null;
  actor: string;
  aksi: string;
  detail: Record<string, unknown> | null;
  createdAt: string | null;
}

type Detail = Record<string, unknown> | null;

/** Judul berbahasa manusia untuk tiap kode aksi dari backend. */
const LABEL_AKSI: Record<string, string> = {
  INVOICE_GENERATE: "Invoice dibuat",
  INVOICE_VERIFIKASI: "Pembayaran disetujui",
  INVOICE_TOLAK: "Pembayaran ditolak",
  INVOICE_BATALKAN: "Invoice dibatalkan",
  REKENING_TAMBAH: "Rekening bank ditambahkan",
  REKENING_UBAH: "Rekening bank diubah",
  REKENING_HAPUS: "Rekening bank dihapus",
  PAKET_UBAH: "Paket diperbarui",
  CRON_MANUAL: "Pemeriksaan langganan (manual)",
  TOKO_PENGGUNA_TAMBAH: "Pengguna toko ditambahkan",
  TOKO_PENGGUNA_UBAH: "Pengguna toko diubah",
  TOKO_PENGGUNA_HAPUS: "Pengguna toko dihapus",
  TOKO_PROFIL_UBAH: "Profil toko diubah",
  ADMIN_PLATFORM_TAMBAH: "Akun pengelola ditambahkan",
  ADMIN_PLATFORM_UBAH: "Akun pengelola diubah",
  ADMIN_PLATFORM_HAPUS: "Akun pengelola dihapus",
  LOGIN_TOKO: "Login pengguna toko",
  LOGIN_PENGELOLA: "Login pengelola",
};

function labelAksi(aksi: string): string {
  const label = LABEL_AKSI[aksi];
  if (label) return label;
  if (aksi.startsWith("TOKO_")) return "Status toko diubah";
  return aksi.split("_").join(" ");
}

function rupiah(n: number): string {
  return "Rp " + new Intl.NumberFormat("id-ID").format(n);
}

/** Ubah JSON detail mentah backend menjadi kalimat yang bisa dibaca manusia. */
function kalimatDetail(aksi: string, d: Detail): string {
  if (!d) return "-";
  const s = (k: string): string | undefined => (typeof d[k] === "string" ? (d[k] as string) : undefined);
  const n = (k: string): number | undefined => (typeof d[k] === "number" ? (d[k] as number) : undefined);
  switch (aksi) {
    case "INVOICE_GENERATE": {
      const inv = s("nomorInvoice") ?? "-";
      const total = n("total");
      const periode = s("periode");
      const sudah = d["sudahAda"] === true;
      return (
        `Invoice ${inv}` +
        (periode ? ` (periode ${periode})` : "") +
        (total !== undefined ? ` senilai ${rupiah(total)}` : "") +
        (sudah ? " — sudah ada sebelumnya, tidak dibuat lagi." : " dibuat.")
      );
    }
    case "INVOICE_VERIFIKASI": {
      const inv = s("invoice") ?? "-";
      const tgl = s("perpanjangSampai");
      return (
        `Pembayaran ${inv} disetujui — langganan diperpanjang` + (tgl ? ` sampai ${tanggalWib(tgl)}.` : ".")
      );
    }
    case "INVOICE_TOLAK": {
      const inv = s("invoice") ?? "-";
      const alasan = s("alasan");
      return `Pembayaran ${inv} ditolak — ${alasan ? `alasannya: "${alasan}"` : "alasan tidak tercatat"}.`;
    }
    case "INVOICE_BATALKAN":
      return `Invoice ${s("invoice") ?? "-"} dibatalkan.`;
    case "REKENING_TAMBAH":
      return `Rekening bank ${s("bank") ?? "(tak dikenal)"} (ID ${n("id") ?? "-"} ) ditambahkan.`;
    case "REKENING_UBAH":
      return `Rekening bank ID ${n("id") ?? "-"} diubah.`;
    case "REKENING_HAPUS":
      return `Rekening bank ID ${n("id") ?? "-"} dihapus.`;
    case "PAKET_UBAH":
      return `Paket ${s("nama") ?? "(tak dikenal)"} (ID ${n("id") ?? "-"}) diperbarui.`;
    case "TOKO_PENGGUNA_TAMBAH": {
      const u = s("namaPengguna") ?? s("email") ?? "-";
      const g = s("grup");
      return `Pengguna baru "${u}"${g ? ` (grup ${g})` : ""} ditambahkan ke toko ini.`;
    }
    case "TOKO_PENGGUNA_UBAH": {
      const u = s("namaPengguna") ?? s("email") ?? "-";
      const status = s("status");
      const adaPerubahan: string[] = [];
      if (status) adaPerubahan.push(`status kini ${status === "Aktif" ? "Aktif" : "Nonaktif (suspend)"}`);
      if (s("grup")) adaPerubahan.push(`grup jadi ${s("grup")}`);
      if (d["sandiBaru"] === true) adaPerubahan.push("password direset");
      return `Pengguna "${u}" diperbarui` + (adaPerubahan.length ? ` — ${adaPerubahan.join(", ")}.` : ".");
    }
    case "TOKO_PENGGUNA_HAPUS": {
      const u = s("namaPengguna") ?? s("email") ?? "-";
      return (
        `Pengguna "${u}" dihapus dari toko ini` +
        (d["induk"] === true ? " (termasuk akun pemilik/induk)." : ".")
      );
    }
    case "ADMIN_PLATFORM_TAMBAH":
      return `Akun pengelola "${s("nama") ?? s("email") ?? "-"}" (${s("email") ?? "-"}) ditambahkan.`;
    case "ADMIN_PLATFORM_UBAH": {
      const status = s("status");
      const ubah: string[] = [];
      if (status) ubah.push(`status kini ${status}`);
      if (d["sandiBaru"] === true) ubah.push("password direset");
      return (
        `Akun pengelola "${s("nama") ?? s("email") ?? "-"}" diperbarui` +
        (ubah.length ? ` — ${ubah.join(", ")}.` : ".")
      );
    }
    case "ADMIN_PLATFORM_HAPUS":
      return `Akun pengelola "${s("nama") ?? s("email") ?? "-"}" (${s("email") ?? "-"}) dihapus.`;
    case "LOGIN_TOKO": {
      const nama = s("namaPengguna") ?? s("email") ?? "-";
      const email = s("email");
      return (
        `Pengguna "${nama}"${email ? ` (${email})` : ""} login — ` +
        `IP ${s("ip") ?? "-"}, ${s("negara") ?? "-"}, ISP ${s("isp") ?? "-"}, perangkat ${s("device") ?? "-"}.`
      );
    }
    case "LOGIN_PENGELOLA": {
      const nama = s("nama") ?? s("email") ?? "-";
      const email = s("email");
      return (
        `Akun pengelola "${nama}"${email ? ` (${email})` : ""} login — ` +
        `IP ${s("ip") ?? "-"}, ${s("negara") ?? "-"}, ISP ${s("isp") ?? "-"}, perangkat ${s("device") ?? "-"}.`
      );
    }
    case "TOKO_PROFIL_UBAH": {
      const kolom = Array.isArray(d["kolom"]) ? (d["kolom"] as string[]) : [];
      const namaKolom: Record<string, string> = {
        nama_toko: "nama toko",
        email_owner: "email owner",
        telepon: "telepon",
        alamat: "alamat",
      };
      const ubah = kolom.map((k) => namaKolom[k] ?? k).join(", ");
      return `Profil toko (${s("slug") ?? "-"}) diperbarui` + (ubah ? ` — kolom: ${ubah}.` : ".");
    }
    case "CRON_MANUAL": {
      const expired = Array.isArray(d["expired"]) ? (d["expired"] as unknown[]).length : 0;
      const dibuat = Array.isArray(d["invoiceDibuat"])
        ? (d["invoiceDibuat"] as Record<string, unknown>[])
        : [];
      const baru = dibuat.filter((x) => x && "nomor" in x).length;
      const gagal = dibuat.length - baru;
      return (
        `Pemeriksaan otomatis dijalankan: ` +
        `${expired} toko kedaluwarsa, ${baru} invoice baru dibuat` +
        (gagal ? `, ${gagal} gagal` : "") +
        `.`
      );
    }
  }
  // TOKO_<statusBaru> — detail: {tokoId, slug, dari}
  if (aksi.startsWith("TOKO_")) {
    const status = aksi.slice("TOKO_".length);
    const dari = s("dari") ?? "?";
    const slug = s("slug");
    return `Status toko${slug ? ` ${slug}` : ""} diubah: ${dari} → ${status}.`;
  }
  // Kode tak dikenal: tampilkan JSON apa adanya agar tidak kehilangan informasi.
  return JSON.stringify(d);
}

function PlatformLogTable({ params }: { params?: Record<string, string | undefined> } = {}) {
  const columns: ColumnDef<LogRow, unknown>[] = useMemo(
    () => [
      {
        accessorKey: "createdAt",
        header: "Waktu",
        cell: (c) => (
          <span className="whitespace-nowrap font-data text-xs">
            {c.getValue<string>() ? formatWib(c.getValue<string>()) : "-"}
          </span>
        ),
      },
      { accessorKey: "actor", header: "Aktor" },
      {
        accessorKey: "aksi",
        header: "Kejadian",
        cell: (c) => (
          <span
            title={c.getValue<string>()}
            className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"
          >
            {labelAksi(c.getValue<string>())}
          </span>
        ),
      },
      {
        accessorKey: "detail",
        header: "Detail",
        cell: (c) => {
          const d = c.getValue<Record<string, unknown> | null>();
          return (
            <span className="block max-w-md break-words text-xs text-ink-soft dark:text-slate-300">
              {kalimatDetail(c.row.original.aksi, d)}
            </span>
          );
        },
      },
    ],
    []
  );
  return (
    <DataTable
      url="/api/platform/log"
      queryKey={["log", params?.idtoko ?? "semua"]}
      params={params}
      columns={columns}
      pageSize={10}
      emptyTitle="Belum ada aktivitas"
    />
  );
}

export { PlatformLogTable };
