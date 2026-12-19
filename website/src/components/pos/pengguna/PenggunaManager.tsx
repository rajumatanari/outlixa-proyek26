"use client";

import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { SelectInput, TextInput, PasswordInput } from "@/components/ui/form/Inputs";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";
import { formatWib } from "@/lib/format";

interface PenggunaRow {
  id: number;
  namaPengguna: string;
  email: string;
  namaLengkap: string | null;
  grup: string;
  statusUser: string;
  terakhirLogin: string | null;
  ipLogin: string | null;
  negaraLogin: string | null;
  ispLogin: string | null;
  deviceLogin: string | null;
  /** true = akun induk (owner toko) — tidak boleh dihapus dari halaman toko. */
  induk?: boolean;
}

const buatSchema = z
  .object({
    namaPengguna: z.string().trim().min(3, "Username minimal 3 karakter").max(50),
    email: z.string().trim().email("Format email tidak valid"),
    kataSandi: z.string().min(8, "Password minimal 8 karakter").max(72, "Password maksimal 72 karakter"),
    ulangiKataSandi: z.string(),
    namaLengkap: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(50),
    grup: z.string().min(1, "Grup wajib dipilih"),
  })
  .refine((v) => v.ulangiKataSandi === v.kataSandi, {
    message: "Ulangi password tidak sama",
    path: ["ulangiKataSandi"],
  });
type BuatInput = z.infer<typeof buatSchema>;

const ubahSchema = z.object({
  namaLengkap: z.string().trim().min(3).max(50),
  grup: z.string().min(1),
  statusUser: z.enum(["Aktif", "Nonaktif"]),
});
type UbahInput = z.infer<typeof ubahSchema>;

/* Modal "Ubah Password" TERPISAH: password baru + ulangi, keduanya wajib. */
const passSchema = z
  .object({
    kataSandiBaru: z.string().min(8, "Password minimal 8 karakter").max(72, "Password maksimal 72 karakter"),
    ulangi: z.string().min(8, "Ulangi password minimal 8 karakter").max(72, "Password maksimal 72 karakter"),
  })
  .refine((v) => v.ulangi === v.kataSandiBaru, {
    message: "Ulangi password tidak sama",
    path: ["ulangi"],
  });
type PassInput = z.infer<typeof passSchema>;

interface Props {
  bolehSimpan: boolean;
  bolehUbah: boolean;
  bolehHapus: boolean;
  /** userId akun yang login — untuk menyembunyikan tombol hapus akun sendiri. */
  sayaId?: number;
}

interface OpsiGrup {
  value: string;
  label: string;
}

/** Respons GET /api/pengguna: baris pengguna + daftar grup dalam satu payload. */
type ResponsPengguna = ApiSukses<PenggunaRow[]> & { grups: { namaGrup: string }[] };

interface MuatanPengguna {
  rows: PenggunaRow[];
  grups: OpsiGrup[];
}

export default function PenggunaManager({ bolehSimpan, bolehUbah, bolehHapus, sayaId }: Props) {
  const qc = useQueryClient();
  const [tambahOpen, setTambahOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<PenggunaRow | null>(null);
  const [passTarget, setPassTarget] = useState<PenggunaRow | null>(null);
  const { data: muatan } = useQuery<MuatanPengguna>({
    queryKey: ["pengguna", "meta"],
    queryFn: async () => {
      try {
        const json = await ambilJson<ResponsPengguna>("/api/pengguna", undefined, "Gagal memuat pengguna");
        return {
          rows: [],
          grups: json.grups.map((g) => ({ value: g.namaGrup, label: g.namaGrup })),
        };
      } catch (e) {
        toastError(e instanceof Error ? e.message : "Gagal memuat pengguna");
        throw e;
      }
    },
  });
  const grups: OpsiGrup[] = muatan?.grups ?? [];
  const formBuat = useForm<BuatInput>({
    resolver: zodResolver(buatSchema),
    defaultValues: {
      namaPengguna: "",
      email: "",
      kataSandi: "",
      ulangiKataSandi: "",
      namaLengkap: "",
      grup: "",
    },
  });
  const formUbah = useForm<UbahInput>({
    resolver: zodResolver(ubahSchema),
    defaultValues: { namaLengkap: "", grup: "", statusUser: "Aktif" },
  });
  const formPass = useForm<PassInput>({
    resolver: zodResolver(passSchema),
    defaultValues: { kataSandiBaru: "", ulangi: "" },
  });
  const buatMutasi = useMutation({
    mutationFn: async (v: BuatInput) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/pengguna",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(v),
        },
        "Gagal menambah"
      ),
    onSuccess: (_r, v) => {
      toastSuccess(`Pengguna "${v.namaPengguna}" ditambahkan`);
      setTambahOpen(false);
      void qc.invalidateQueries({ queryKey: ["pengguna"] });
    },
    onError: (e) => toastError(e.message),
  });
  async function simpanBuat(v: BuatInput): Promise<void> {
    try {
      await buatMutasi.mutateAsync(v);
    } catch {
      // pesan sudah ditampilkan onError
    }
  }
  const ubahMutasi = useMutation({
    mutationFn: async (v: { id: number; input: UbahInput }) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/pengguna",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          // Password TIDAK dikirim lewat endpoint ubah data — gunakan
          // modal "Ubah Password" → PATCH /api/pengguna/password.
          body: JSON.stringify({ id: v.id, ...v.input }),
        },
        "Gagal menyimpan"
      ),
    onSuccess: () => {
      toastSuccess("Pengguna diperbarui");
      setEditTarget(null);
      void qc.invalidateQueries({ queryKey: ["pengguna"] });
    },
    onError: (e) => toastError(e.message),
  });
  async function simpanUbah(v: UbahInput): Promise<void> {
    if (!editTarget) return;
    try {
      await ubahMutasi.mutateAsync({ id: editTarget.id, input: v });
    } catch {
      // pesan sudah ditampilkan onError
    }
  }
  const passMutasi = useMutation({
    mutationFn: async (v: { id: number; input: PassInput }) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/pengguna/password",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: v.id,
            kataSandiBaru: v.input.kataSandiBaru,
            konfirmasiKataSandi: v.input.ulangi,
          }),
        },
        "Gagal menyimpan password"
      ),
    onSuccess: () => {
      toastSuccess("Password diperbarui");
      setPassTarget(null);
    },
    onError: (e) => toastError(e.message),
  });
  async function simpanPassword(v: PassInput): Promise<void> {
    if (!passTarget) return;
    try {
      await passMutasi.mutateAsync({ id: passTarget.id, input: v });
    } catch {
      // pesan sudah ditampilkan onError
    }
  }
  const hapusMutasi = useMutation({
    mutationFn: async (p: PenggunaRow) =>
      ambilJson<ApiSukses<unknown>>(`/api/pengguna?id=${p.id}`, { method: "DELETE" }, "Gagal menghapus"),
    onSuccess: () => {
      toastSuccess("Terhapus");
      void qc.invalidateQueries({ queryKey: ["pengguna"] });
    },
    onError: (e) => toastError(e.message),
  });
  async function hapus(p: PenggunaRow) {
    if (!(await confirmHapus(`Hapus "${p.namaPengguna}"?`))) return;
    hapusMutasi.mutate(p);
  }
  const columns: Array<ColumnDef<PenggunaRow>> = [
    {
      accessorKey: "namaPengguna",
      header: "Username",
      cell: (c) => <span className="font-semibold">{c.getValue<string>()}</span>,
    },
    { accessorKey: "email", header: "Email" },
    { accessorKey: "namaLengkap", header: "Nama Lengkap" },
    {
      accessorKey: "grup",
      header: "Grup",
      cell: (c) => (
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          {c.getValue<string>()}
        </span>
      ),
    },
    {
      accessorKey: "statusUser",
      header: "Status",
      cell: (c) =>
        c.getValue<string>() === "Aktif" ? (
          <span className="rounded-full bg-pv-lime/60 px-2.5 py-1 text-xs font-semibold text-ink dark:bg-pv-lime/15 dark:text-pv-lime">
            Aktif
          </span>
        ) : (
          <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-ink-soft dark:bg-white/10 dark:text-slate-300">
            Nonaktif
          </span>
        ),
    },
    {
      accessorKey: "terakhirLogin",
      header: "Login Terakhir",
      cell: (c) => {
        const v = c.getValue<string>();
        const p = c.row.original;
        return (
          <div className="text-xs text-ink-faint">
            <div>{v ? formatWib(v) : "belum pernah"}</div>
            {(p.ipLogin || p.negaraLogin || p.ispLogin || p.deviceLogin) && (
              <div className="mt-1 text-[11px] leading-relaxed">
                {[p.ipLogin, p.negaraLogin, p.ispLogin].filter(Boolean).join(" · ")}
                {p.deviceLogin && <div>{p.deviceLogin}</div>}
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "aksi",
      header: "",
      enableSorting: false,
      cell: (c) => {
        const p = c.row.original;
        const induk = p.induk === true;
        const sendiri = sayaId !== undefined && p.id === sayaId;
        return (
          <div className="flex justify-end gap-2">
            {bolehUbah && (
              <button
                type="button"
                onClick={() => {
                  setEditTarget(p);
                  formUbah.reset({
                    namaLengkap: p.namaLengkap ?? "",
                    grup: p.grup,
                    statusUser: p.statusUser === "Aktif" ? "Aktif" : "Nonaktif",
                  });
                }}
                className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
              >
                Ubah
              </button>
            )}
            {bolehUbah && (
              <button
                type="button"
                onClick={() => {
                  setPassTarget(p);
                  formPass.reset({ kataSandiBaru: "", ulangi: "" });
                }}
                className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft hover:bg-surface-muted dark:border-line-dark dark:text-slate-300 dark:hover:bg-surface-muted/10"
              >
                Password
              </button>
            )}
            {/* Tombol hapus: sembunyi untuk akun induk & akun sendiri
  (paritas guard Go: induk hanya dihapus via platform). */}
            {bolehHapus && !induk && !sendiri && (
              <button
                type="button"
                onClick={() => hapus(p)}
                className="cursor-pointer rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                Hapus
              </button>
            )}
          </div>
        );
      },
    },
  ];
  return (
    <>
      <div className="mb-4">
        {bolehSimpan && (
          <GlassButton ikon="fa-solid fa-user-plus" onClick={() => setTambahOpen(true)}>
            Tambah Pengguna
          </GlassButton>
        )}
      </div>
      <DataTable
        url="/api/pengguna"
        queryKey="pengguna"
        columns={columns}
        pageSize={12}
        emptyTitle="Data belum ada"
        emptyDescription="Belum ada pengguna lain selain owner."
      />
      {/* Modal tambah */}
      <GlassModal open={tambahOpen} onClose={() => setTambahOpen(false)} title="Tambah Pengguna">
        <form onSubmit={formBuat.handleSubmit(simpanBuat)} className="space-y-4" noValidate>
          <TextInput
            id="b-nama"
            label="Nama Lengkap"
            placeholder="Budi Santoso"
            error={formBuat.formState.errors.namaLengkap?.message}
            {...formBuat.register("namaLengkap")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              id="b-user"
              label="Username"
              placeholder="budi"
              error={formBuat.formState.errors.namaPengguna?.message}
              {...formBuat.register("namaPengguna")}
            />
            <SelectInput
              id="b-grup"
              label="Grup"
              options={[{ value: "", label: "— Pilih —" }, ...grups]}
              error={formBuat.formState.errors.grup?.message}
              {...formBuat.register("grup")}
            />
          </div>
          <TextInput
            id="b-email"
            type="email"
            label="Email (untuk login)"
            placeholder="budi@toko.com"
            error={formBuat.formState.errors.email?.message}
            {...formBuat.register("email")}
          />
          <PasswordInput
            id="b-pass"
            label="Password"
            placeholder="Min. 8 karakter"
            autoComplete="new-password"
            error={formBuat.formState.errors.kataSandi?.message}
            {...formBuat.register("kataSandi")}
          />
          <PasswordInput
            id="b-pass2"
            label="Ulangi Password"
            placeholder="Ketik ulang password"
            autoComplete="new-password"
            error={formBuat.formState.errors.ulangiKataSandi?.message}
            {...formBuat.register("ulangiKataSandi")}
          />
          <div className="flex justify-end">
            <GlassButton type="submit" disabled={formBuat.formState.isSubmitting}>
              Tambah
            </GlassButton>
          </div>
        </form>
      </GlassModal>
      {/* Modal ubah data (tanpa password — dipisah ke modal Ubah Password) */}
      <GlassModal
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
        title={`Ubah ${editTarget?.namaPengguna ?? ""}`}
        size="sm"
      >
        <form onSubmit={formUbah.handleSubmit(simpanUbah)} className="space-y-4" noValidate>
          <TextInput
            id="u-nama"
            label="Nama Lengkap"
            error={formUbah.formState.errors.namaLengkap?.message}
            {...formUbah.register("namaLengkap")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput id="u-grup" label="Grup" options={grups} {...formUbah.register("grup")} />
            <SelectInput
              id="u-status"
              label="Status"
              options={[
                { value: "Aktif", label: "Aktif" },
                { value: "Nonaktif", label: "Nonaktif" },
              ]}
              {...formUbah.register("statusUser")}
            />
          </div>
          <div className="flex justify-end">
            <GlassButton type="submit" disabled={formUbah.formState.isSubmitting}>
              Simpan
            </GlassButton>
          </div>
        </form>
      </GlassModal>
      {/* Modal khusus Ubah Password (endpoint terpisah /api/pengguna/password) */}
      <GlassModal
        open={passTarget !== null}
        onClose={() => setPassTarget(null)}
        title={`Ubah Password ${passTarget?.namaPengguna ?? ""}`}
        size="sm"
      >
        <form onSubmit={formPass.handleSubmit(simpanPassword)} className="space-y-4" noValidate>
          <PasswordInput
            id="p-baru"
            label="Password Baru"
            placeholder="Min. 8 karakter"
            autoComplete="new-password"
            error={formPass.formState.errors.kataSandiBaru?.message}
            {...formPass.register("kataSandiBaru")}
          />
          <PasswordInput
            id="p-ulang"
            label="Ulangi Password"
            placeholder="Ketik ulang password"
            autoComplete="new-password"
            error={formPass.formState.errors.ulangi?.message}
            {...formPass.register("ulangi")}
          />
          <div className="flex justify-end">
            <GlassButton type="submit" disabled={formPass.formState.isSubmitting}>
              Simpan Password
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </>
  );
}
