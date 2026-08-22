"use client";

import { useCallback, useEffect, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { SelectInput, TextInput } from "@/components/ui/form/Inputs";
import { EmptyState, SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";

interface PenggunaRow {
  id: number;
  namaPengguna: string;
  email: string;
  namaLengkap: string | null;
  grup: string;
  statusUser: string;
  terakhirLogin: string | null;
}

const buatSchema = z.object({
  namaPengguna: z.string().trim().min(3, "Username minimal 3 karakter").max(50),
  email: z.string().trim().email("Format email tidak valid"),
  kataSandi: z.string().min(6, "Password minimal 6 karakter"),
  namaLengkap: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(50),
  grup: z.string().min(1, "Grup wajib dipilih"),
});
type BuatInput = z.infer<typeof buatSchema>;

const ubahSchema = z.object({
  namaLengkap: z.string().trim().min(3).max(50),
  grup: z.string().min(1),
  statusUser: z.enum(["Aktif", "Nonaktif"]),
  kataSandiBaru: z
    .string()
    .refine((v) => v === "" || v.length >= 6, "Minimal 6 karakter atau kosongkan"),
});
type UbahInput = z.infer<typeof ubahSchema>;

interface Props {
  bolehSimpan: boolean;
  bolehUbah: boolean;
  bolehHapus: boolean;
}

export default function PenggunaManager({ bolehSimpan, bolehUbah, bolehHapus }: Props) {
  const [data, setData] = useState<PenggunaRow[] | null>(null);
  const [grups, setGrups] = useState<{ value: string; label: string }[]>([]);
  const [tambahOpen, setTambahOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<PenggunaRow | null>(null);

  const muat = useCallback(async () => {
    try {
      const res = await fetch("/api/pengguna");
      const json = await res.json();
      if (!json.ok) {
        toastError("Gagal memuat pengguna");
        return;
      }
      setData(json.data);
      setGrups(json.grups.map((g: { namaGrup: string }) => ({ value: g.namaGrup, label: g.namaGrup })));
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  const formBuat = useForm<BuatInput>({
    resolver: zodResolver(buatSchema),
    defaultValues: { namaPengguna: "", email: "", kataSandi: "", namaLengkap: "", grup: "" },
  });
  const formUbah = useForm<UbahInput>({
    resolver: zodResolver(ubahSchema),
    defaultValues: { namaLengkap: "", grup: "", statusUser: "Aktif", kataSandiBaru: "" },
  });

  async function simpanBuat(v: BuatInput) {
    try {
      const res = await fetch("/api/pengguna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      const json = await res.json();
      if (!json.ok) {
        toastError(json.pesan ?? "Gagal menambah");
        return;
      }
      toastSuccess(`Pengguna "${v.namaPengguna}" ditambahkan`);
      setTambahOpen(false);
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }

  async function simpanUbah(v: UbahInput) {
    if (!editTarget) return;
    try {
      const res = await fetch("/api/pengguna", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editTarget.id, ...v }),
      });
      const json = await res.json();
      if (!json.ok) {
        toastError(json.pesan ?? "Gagal menyimpan");
        return;
      }
      toastSuccess("Pengguna diperbarui");
      setEditTarget(null);
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }

  async function hapus(p: PenggunaRow) {
    if (!(await confirmHapus(`Hapus "${p.namaPengguna}"?`))) return;
    try {
      const res = await fetch(`/api/pengguna?id=${p.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!json.ok) {
        toastError(json.pesan ?? "Gagal menghapus");
        return;
      }
      toastSuccess("Terhapus");
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }

  const columns: Array<ColumnDef<PenggunaRow>> = [
    { accessorKey: "namaPengguna", header: "Username", cell: (c) => <span className="font-semibold">{c.getValue<string>()}</span> },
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
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Aktif</span>
        ) : (
          <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">Nonaktif</span>
        ),
    },
    {
      accessorKey: "terakhirLogin",
      header: "Login Terakhir",
      cell: (c) => {
        const v = c.getValue<string>();
        return <span className="text-xs text-slate-400">{v ? new Date(v).toLocaleString("id-ID") : "belum pernah"}</span>;
      },
    },
    {
      id: "aksi",
      header: "",
      enableSorting: false,
      cell: (c) => {
        const p = c.row.original;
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
                    kataSandiBaru: "",
                  });
                }}
                className="cursor-pointer rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10"
              >
                Ubah
              </button>
            )}
            {bolehHapus && (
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

      {data === null ? (
        <SkeletonTable rows={5} cols={6} />
      ) : data.length === 0 ? (
        <EmptyState icon="fa-solid fa-users" title="Data belum ada" description="Belum ada pengguna lain selain owner." />
      ) : (
        <DataTable columns={columns} data={data} pageSize={12} />
      )}

      {/* Modal tambah */}
      <GlassModal open={tambahOpen} onClose={() => setTambahOpen(false)} title="Tambah Pengguna">
        <form onSubmit={formBuat.handleSubmit(simpanBuat)} className="space-y-4" noValidate>
          <TextInput id="b-nama" label="Nama Lengkap" placeholder="Budi Santoso" error={formBuat.formState.errors.namaLengkap?.message} {...formBuat.register("namaLengkap")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput id="b-user" label="Username" placeholder="budi" error={formBuat.formState.errors.namaPengguna?.message} {...formBuat.register("namaPengguna")} />
            <SelectInput id="b-grup" label="Grup" options={[{ value: "", label: "— Pilih —" }, ...grups]} error={formBuat.formState.errors.grup?.message} {...formBuat.register("grup")} />
          </div>
          <TextInput id="b-email" type="email" label="Email (untuk login)" placeholder="budi@toko.com" error={formBuat.formState.errors.email?.message} {...formBuat.register("email")} />
          <TextInput id="b-pass" type="password" label="Password" placeholder="Min. 6 karakter" error={formBuat.formState.errors.kataSandi?.message} {...formBuat.register("kataSandi")} />
          <div className="flex justify-end">
            <GlassButton type="submit" disabled={formBuat.formState.isSubmitting}>Tambah</GlassButton>
          </div>
        </form>
      </GlassModal>

      {/* Modal ubah */}
      <GlassModal open={editTarget !== null} onClose={() => setEditTarget(null)} title={`Ubah ${editTarget?.namaPengguna ?? ""}`} size="sm">
        <form onSubmit={formUbah.handleSubmit(simpanUbah)} className="space-y-4" noValidate>
          <TextInput id="u-nama" label="Nama Lengkap" error={formUbah.formState.errors.namaLengkap?.message} {...formUbah.register("namaLengkap")} />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectInput id="u-grup" label="Grup" options={grups} {...formUbah.register("grup")} />
            <SelectInput id="u-status" label="Status" options={[{ value: "Aktif", label: "Aktif" }, { value: "Nonaktif", label: "Nonaktif" }]} {...formUbah.register("statusUser")} />
          </div>
          <TextInput id="u-pass" type="password" label="Password Baru (opsional)" placeholder="Kosongkan jika tidak diubah" error={formUbah.formState.errors.kataSandiBaru?.message} {...formUbah.register("kataSandiBaru")} />
          <div className="flex justify-end">
            <GlassButton type="submit" disabled={formUbah.formState.isSubmitting}>Simpan</GlassButton>
          </div>
        </form>
      </GlassModal>
    </>
  );
}
