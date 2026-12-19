"use client";

import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { PasswordInput, SelectInput, TextInput } from "@/components/ui/form/Inputs";
import { confirmAksi, confirmHapus, toastError, toastSuccess } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";

interface AdminRow {
  id: number;
  nama: string;
  email: string;
  statusAktif: boolean;
  dibuatPada: string | null;
}

interface FormAdmin {
  id: number;
  nama: string;
  email: string;
  statusAktif: boolean;
  kataSandi: string;
  ulangi: string;
}

type Galat = Partial<Record<"nama" | "email" | "kataSandi" | "ulangi", string>>;

const FORM_KOSONG: FormAdmin = {
  id: 0,
  nama: "",
  email: "",
  statusAktif: true,
  kataSandi: "",
  ulangi: "",
};

function validasiForm(f: FormAdmin, buat: boolean): Galat {
  const g: Galat = {};
  const nama = f.nama.trim();
  if (nama.length < 3) g.nama = "Nama minimal 3 karakter";
  else if (nama.length > 100) g.nama = "Nama maksimal 100 karakter";
  const email = f.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) g.email = "Format email tidak valid";
  else if (email.length > 120) g.email = "Email maksimal 120 karakter";
  if (buat || f.kataSandi !== "" || f.ulangi !== "") {
    if (f.kataSandi.length < 8) g.kataSandi = "Password minimal 8 karakter";
    else if (f.kataSandi.length > 72) g.kataSandi = "Password maksimal 72 karakter";
    if (f.ulangi !== f.kataSandi) g.ulangi = "Ulangi password tidak sama";
  }
  return g;
}

function formatTanggal(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

/** Kelola akun yang bisa masuk ke panel pengelola platform. */
export default function AdminPlatformManager({ idSaya }: { idSaya: number }) {
  const qc = useQueryClient();
  const [mode, setMode] = useState<"tutup" | "tambah" | "ubah">("tutup");
  const [form, setForm] = useState<FormAdmin>(FORM_KOSONG);
  const [galat, setGalat] = useState<Galat>({});
  const buat = mode === "tambah";
  const ubahDiri = mode === "ubah" && form.id === idSaya;

  function ubahField<K extends keyof FormAdmin>(k: K, v: FormAdmin[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    setGalat((g) => ({ ...g, [k]: undefined }));
  }

  function bukaTambah() {
    setForm(FORM_KOSONG);
    setGalat({});
    setMode("tambah");
  }

  function bukaUbah(r: AdminRow) {
    setForm({
      id: r.id,
      nama: r.nama,
      email: r.email,
      statusAktif: r.statusAktif,
      kataSandi: "",
      ulangi: "",
    });
    setGalat({});
    setMode("ubah");
  }

  const simpanMutasi = useMutation({
    mutationFn: async ({ nilai, baru }: { nilai: FormAdmin; baru: boolean }) => {
      const body = baru
        ? {
            nama: nilai.nama.trim(),
            email: nilai.email.trim(),
            kataSandi: nilai.kataSandi,
          }
        : {
            id: nilai.id,
            nama: nilai.nama.trim(),
            email: nilai.email.trim(),
            statusAktif: nilai.id === idSaya ? true : nilai.statusAktif,
            kataSandi: nilai.kataSandi,
          };
      const res = await ambilJson<ApiSukses<unknown> & { relogin?: boolean }>(
        "/api/platform/admin",
        {
          method: baru ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
        baru ? "Gagal menambah akun pengelola" : "Gagal menyimpan akun pengelola"
      );
      return { res, baru };
    },
    onSuccess: async ({ res, baru }) => {
      if (res.relogin) {
        toastSuccess("Password diperbarui. Silakan login kembali.");
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/masuk-pengelola";
        return;
      }
      toastSuccess(baru ? "Akun pengelola ditambahkan" : "Akun pengelola diperbarui");
      setMode("tutup");
      void qc.invalidateQueries({ queryKey: ["platform-admin"] });
    },
    onError: (e) => toastError(e.message),
  });

  const statusMutasi = useMutation({
    mutationFn: async (v: { baris: AdminRow; statusBaru: boolean }) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/platform/admin",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: v.baris.id,
            nama: v.baris.nama,
            email: v.baris.email,
            statusAktif: v.statusBaru,
            kataSandi: "",
          }),
        },
        "Gagal mengubah status akun pengelola"
      ),
    onSuccess: (_r, v) => {
      toastSuccess(v.statusBaru ? "Akun pengelola diaktifkan kembali" : "Akun pengelola dinonaktifkan");
      void qc.invalidateQueries({ queryKey: ["platform-admin"] });
    },
    onError: (e) => toastError(e.message),
  });

  const hapusMutasi = useMutation({
    mutationFn: async (r: AdminRow) =>
      ambilJson<ApiSukses<unknown>>(
        `/api/platform/admin?id=${r.id}`,
        { method: "DELETE" },
        "Gagal menghapus akun pengelola"
      ),
    onSuccess: () => {
      toastSuccess("Akun pengelola dihapus");
      void qc.invalidateQueries({ queryKey: ["platform-admin"] });
    },
    onError: (e) => toastError(e.message),
  });

  async function simpan(e: FormEvent) {
    e.preventDefault();
    const g = validasiForm(form, buat);
    setGalat(g);
    if (Object.keys(g).length > 0) return;
    if (ubahDiri && form.kataSandi !== "") {
      const ok = await confirmAksi(
        "Ganti password akun Anda?",
        "Sesi saat ini akan berakhir dan Anda perlu login ulang.",
        "Ya, Ganti"
      );
      if (!ok) return;
    }
    simpanMutasi.mutate({ nilai: form, baru: buat });
  }

  async function toggleStatus(r: AdminRow) {
    const statusBaru = !r.statusAktif;
    if (!statusBaru) {
      const ok = await confirmAksi(
        `Nonaktifkan akun "${r.nama}"?`,
        "Akun tidak bisa login ke panel pengelola sampai diaktifkan kembali.",
        "Ya, Nonaktifkan"
      );
      if (!ok) return;
    }
    statusMutasi.mutate({ baris: r, statusBaru });
  }

  async function hapus(r: AdminRow) {
    if (!(await confirmHapus(`Hapus akun pengelola "${r.nama}" (${r.email})?`))) return;
    hapusMutasi.mutate(r);
  }

  const columns: ColumnDef<AdminRow, unknown>[] = [
    {
      accessorKey: "nama",
      header: "Nama",
      cell: (c) => {
        const r = c.row.original;
        return (
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{r.nama}</span>
            {r.id === idSaya && (
              <span className="rounded-full bg-pv-lime/40 px-2 py-0.5 text-[10px] font-semibold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
                Anda
              </span>
            )}
          </span>
        );
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: (c) => <span className="font-data text-xs">{c.getValue<string>()}</span>,
    },
    {
      accessorKey: "statusAktif",
      header: "Status",
      cell: (c) => {
        const aktif = c.getValue<boolean>();
        return (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              aktif
                ? "bg-pv-lime text-pv-ink"
                : "bg-surface-muted text-ink-soft dark:bg-white/10 dark:text-slate-300"
            }`}
          >
            {aktif ? "Aktif" : "Nonaktif"}
          </span>
        );
      },
    },
    {
      accessorKey: "dibuatPada",
      header: "Dibuat",
      cell: (c) => <span className="font-data text-xs">{formatTanggal(c.getValue<string | null>())}</span>,
    },
    {
      id: "aksi",
      header: "",
      enableSorting: false,
      cell: (c) => {
        const r = c.row.original;
        const diri = r.id === idSaya;
        return (
          <div className="flex flex-wrap justify-end gap-1.5">
            <button
              type="button"
              onClick={() => bukaUbah(r)}
              title={diri ? "Ubah data / ganti password akun sendiri" : "Ubah data / reset password"}
              className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
            >
              <i className="fa-solid fa-pen mr-1" aria-hidden="true" />
              Ubah
            </button>
            <button
              type="button"
              onClick={() => toggleStatus(r)}
              disabled={diri || statusMutasi.isPending}
              title={
                diri
                  ? "Akun sendiri tidak bisa dinonaktifkan"
                  : r.statusAktif
                    ? "Nonaktifkan akun"
                    : "Aktifkan kembali akun"
              }
              className={`cursor-pointer rounded-[10px] border px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                r.statusAktif
                  ? "border-amber-400/60 text-amber-600 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-500/10"
                  : "border-pv-ink/30 text-ink hover:bg-pv-lime/40 dark:border-line-dark dark:text-pv-lime dark:hover:bg-pv-lime/15"
              }`}
            >
              <i
                className={`fa-solid ${r.statusAktif ? "fa-user-slash" : "fa-user-check"} mr-1`}
                aria-hidden="true"
              />
              {r.statusAktif ? "Nonaktifkan" : "Aktifkan"}
            </button>
            <button
              type="button"
              onClick={() => hapus(r)}
              disabled={diri || hapusMutasi.isPending}
              title={
                diri
                  ? "Dilarang menghapus akun sendiri — minta admin pengelola lain"
                  : "Hapus akun pengelola"
              }
              className="cursor-pointer rounded-lg border border-destructive/40 px-2.5 py-1.5 text-xs font-semibold text-destructive transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-red-500/10"
            >
              <i className="fa-solid fa-trash-can mr-1" aria-hidden="true" />
              Hapus
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
      >
        <i className="fa-solid fa-ban mt-0.5" aria-hidden="true" />
        <p>
          <strong>Larangan:</strong> akun yang sedang login tidak bisa menghapus dirinya sendiri. Akun
          sendiri hanya bisa dihapus oleh admin pengelola lain.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink-soft dark:text-ink-faint">
          Akun di sini bisa login lewat <span className="font-data">/masuk-pengelola</span> dan mengakses
          seluruh panel pengelola. Minimal harus ada satu akun aktif.
        </p>
        <GlassButton ikon="fa-solid fa-user-plus" onClick={bukaTambah}>
          Tambah Akun Pengelola
        </GlassButton>
      </div>
      <DataTable<AdminRow>
        url="/api/platform/admin"
        queryKey="platform-admin"
        columns={columns}
        pageSize={10}
        emptyTitle="Belum ada akun pengelola"
        emptyDescription="Tambahkan akun pengelola untuk memberi akses ke panel platform."
      />

      <GlassModal
        open={mode !== "tutup"}
        onClose={() => setMode("tutup")}
        title={buat ? "Tambah Akun Pengelola" : "Ubah Akun Pengelola"}
      >
        <form onSubmit={simpan} className="space-y-4" noValidate>
          <TextInput
            id="ap-nama"
            label="Nama"
            placeholder="Contoh: Budi Santoso"
            value={form.nama}
            onChange={(e) => ubahField("nama", e.target.value)}
            error={galat.nama}
          />
          <TextInput
            id="ap-email"
            type="email"
            label="Email (untuk login)"
            placeholder="admin@stronex.test"
            autoComplete="email"
            value={form.email}
            onChange={(e) => ubahField("email", e.target.value)}
            error={galat.email}
          />
          {!buat && (
            <SelectInput
              id="ap-status"
              label="Status"
              disabled={ubahDiri}
              value={form.statusAktif ? "Aktif" : "Nonaktif"}
              onChange={(e) => ubahField("statusAktif", e.target.value === "Aktif")}
              options={[
                { value: "Aktif", label: "Aktif" },
                { value: "Nonaktif", label: "Nonaktif (tidak bisa login)" },
              ]}
            />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <PasswordInput
              id="ap-sandi"
              label={buat ? "Password" : "Password baru (opsional)"}
              placeholder={buat ? "Min. 8 karakter" : "Kosongkan bila tidak diubah"}
              autoComplete="new-password"
              value={form.kataSandi}
              onChange={(e) => ubahField("kataSandi", e.target.value)}
              error={galat.kataSandi}
            />
            <PasswordInput
              id="ap-ulangi"
              label="Ulangi Password"
              placeholder="Ketik ulang password"
              autoComplete="new-password"
              value={form.ulangi}
              onChange={(e) => ubahField("ulangi", e.target.value)}
              error={galat.ulangi}
            />
          </div>
          {ubahDiri && (
            <p className="text-xs text-ink-faint">
              Akun sendiri tidak bisa dinonaktifkan atau dihapus. Hapus akun sendiri hanya bisa dilakukan
              oleh admin pengelola lain. Mengganti password akan mengakhiri sesi ini.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <GlassButton type="button" varian="ghost" onClick={() => setMode("tutup")}>
              Batal
            </GlassButton>
            <GlassButton type="submit" disabled={simpanMutasi.isPending}>
              {buat ? "Tambah" : "Simpan"}
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </>
  );
}
