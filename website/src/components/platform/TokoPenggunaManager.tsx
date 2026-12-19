"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { SelectInput, TextInput, PasswordInput } from "@/components/ui/form/Inputs";
import { toastError, toastSuccess, confirmAksi, confirmHapus } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";
import { formatWib } from "@/lib/format";

export interface TokoPenggunaRow {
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
  /** true = akun induk (pemilik toko) — boleh dihapus oleh platform, tapi dengan konfirmasi ekstra. */
  induk: boolean;
}

interface Props {
  idToko: number;
  pengguna: TokoPenggunaRow[];
  /** Daftar grup milik toko (untuk pilihan select). */
  grups: string[];
}

const buatSchema = z
  .object({
    namaLengkap: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(50, "Maksimal 50 karakter"),
    namaPengguna: z.string().trim().min(3, "Username minimal 3 karakter").max(50, "Maksimal 50 karakter"),
    email: z.string().trim().email("Format email tidak valid"),
    kataSandi: z.string().min(8, "Password minimal 8 karakter").max(72, "Password maksimal 72 karakter"),
    ulangiKataSandi: z.string(),
    grup: z.string().min(1, "Grup wajib dipilih"),
  })
  .refine((v) => v.ulangiKataSandi === v.kataSandi, {
    message: "Ulangi password tidak sama",
    path: ["ulangiKataSandi"],
  });
type BuatInput = z.infer<typeof buatSchema>;

const ubahSchema = z
  .object({
    namaLengkap: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(50, "Maksimal 50 karakter"),
    grup: z.string().min(1, "Grup wajib dipilih"),
    statusUser: z.enum(["Aktif", "Nonaktif"]),
    kataSandiBaru: z.string(),
  })
  .refine((v) => v.kataSandiBaru === "" || (v.kataSandiBaru.length >= 8 && v.kataSandiBaru.length <= 72), {
    message: "Password baru minimal 8 / maksimal 72 karakter (kosongkan bila tidak diubah)",
    path: ["kataSandiBaru"],
  });
type UbahInput = z.infer<typeof ubahSchema>;

/** Kelola (tambah/ubah/status/hapus) pengguna satu toko dari panel pengelola. */
export default function TokoPenggunaManager({ idToko, pengguna, grups }: Props) {
  const router = useRouter();
  const [tambahOpen, setTambahOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<TokoPenggunaRow | null>(null);
  const opsiGrup = [{ value: "", label: "— Pilih —" }, ...grups.map((g) => ({ value: g, label: g }))];
  const formBuat = useForm<BuatInput>({
    resolver: zodResolver(buatSchema),
    defaultValues: {
      namaLengkap: "",
      namaPengguna: "",
      email: "",
      kataSandi: "",
      ulangiKataSandi: "",
      grup: "",
    },
  });
  const formUbah = useForm<UbahInput>({
    resolver: zodResolver(ubahSchema),
    defaultValues: { namaLengkap: "", grup: "", statusUser: "Aktif", kataSandiBaru: "" },
  });
  /* ---------- mutasi (semua -> router.refresh agar data server ikut segar) ---------- */
  const buatMutasi = useMutation({
    mutationFn: async (v: BuatInput) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/platform/toko/pengguna",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToko, ...v }),
        },
        "Gagal menambah pengguna"
      ),
    onSuccess: (_r, v) => {
      toastSuccess(`Pengguna "${v.namaPengguna}" ditambahkan`);
      setTambahOpen(false);
      router.refresh();
    },
    onError: (e) => toastError(e.message),
  });
  const ubahMutasi = useMutation({
    mutationFn: async (v: { id: number; input: UbahInput }) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/platform/toko/pengguna",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: v.id,
            idToko,
            namaLengkap: v.input.namaLengkap,
            grup: v.input.grup,
            statusUser: v.input.statusUser,
            // kataSandiBaru kosong = password tidak diubah
            kataSandiBaru: v.input.kataSandiBaru,
          }),
        },
        "Gagal menyimpan pengguna"
      ),
    onSuccess: () => {
      toastSuccess("Pengguna diperbarui");
      setEditTarget(null);
      router.refresh();
    },
    onError: (e) => toastError(e.message),
  });
  const statusMutasi = useMutation({
    mutationFn: async (p: { id: number; statusUser: string }) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/platform/toko/pengguna",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: p.id, idToko, statusUser: p.statusUser }),
        },
        "Gagal mengubah status"
      ),
    onSuccess: (_r, p) => {
      toastSuccess(
        p.statusUser === "Aktif" ? "Pengguna diaktifkan kembali" : "Pengguna ditangguhkan (suspend)"
      );
      router.refresh();
    },
    onError: (e) => toastError(e.message),
  });
  const hapusMutasi = useMutation({
    mutationFn: async (p: TokoPenggunaRow) =>
      ambilJson<ApiSukses<unknown>>(
        `/api/platform/toko/pengguna?id=${p.id}&idToko=${idToko}`,
        { method: "DELETE" },
        "Gagal menghapus pengguna"
      ),
    onSuccess: () => {
      toastSuccess("Pengguna dihapus");
      router.refresh();
    },
    onError: (e) => toastError(e.message),
  });
  /* ---------- aksi dengan konfirmasi ---------- */
  async function simpanBuat(v: BuatInput): Promise<void> {
    try {
      await buatMutasi.mutateAsync(v);
    } catch {
      // pesan sudah ditampilkan onError
    }
  }
  async function simpanUbah(v: UbahInput): Promise<void> {
    if (!editTarget) return;
    try {
      await ubahMutasi.mutateAsync({ id: editTarget.id, input: v });
    } catch {
      // pesan sudah ditampilkan onError
    }
  }
  async function toggleStatus(p: TokoPenggunaRow): Promise<void> {
    const jadi = p.statusUser === "Aktif" ? "Nonaktif" : "Aktif";
    const pemilik = p.induk && jadi === "Nonaktif";
    const ok =
      jadi === "Nonaktif"
        ? await confirmAksi(
            pemilik ? `Suspend akun PEMILIK "${p.namaPengguna}"?` : `Suspend pengguna "${p.namaPengguna}"?`,
            pemilik
              ? "Ini akun induk — memilikinya ditangguhkan juga membuatnya tak bisa masuk ke tokonya terkandang. Pastikan ini memang diinginkan."
              : "Akun ini tidak bisa login sampai diaktifkan kembali.",
            "Ya, Suspend"
          )
        : await confirmAksi(`Aktifkan kembali "${p.namaPengguna}"?`, undefined, "Ya, Aktifkan");
    if (!ok) return;
    statusMutasi.mutate({ id: p.id, statusUser: jadi });
  }
  async function hapus(p: TokoPenggunaRow): Promise<void> {
    if (p.induk) {
      const ok = await confirmAksi(
        `Hapus akun PEMILIK "${p.namaPengguna}"?`,
        "Akun ini adalah pemilik toko (akun induk). Setelah dihapus, pemilik kehilangan akses login ke toko ini. Lanjutkan?",
        "Ya, Hapus Pemilik"
      );
      if (!ok) return;
    } else if (!(await confirmHapus(`Hapus pengguna "${p.namaPengguna}"?`))) {
      return;
    }
    hapusMutasi.mutate(p);
  }
  function tombolAksi(u: TokoPenggunaRow) {
    return (
      <div className="flex flex-wrap justify-end gap-1.5">
        <button
          type="button"
          onClick={() => {
            setEditTarget(u);
            formUbah.reset({
              namaLengkap: u.namaLengkap ?? "",
              grup: u.grup,
              statusUser: u.statusUser === "Aktif" ? "Aktif" : "Nonaktif",
              kataSandiBaru: "",
            });
          }}
          title="Ubah data / reset password"
          className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
        >
          <i className="fa-solid fa-pen mr-1" aria-hidden="true" />
          Ubah
        </button>
        <button
          type="button"
          onClick={() => toggleStatus(u)}
          disabled={statusMutasi.isPending}
          title={
            u.statusUser === "Aktif" ? "Tangguhkan (nonaktifkan) akun" : "Aktifkan kembali akun"
          }
          className={`cursor-pointer rounded-[10px] border px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
            u.statusUser === "Aktif"
              ? "border-amber-400/60 text-amber-600 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-500/10"
              : "border-pv-ink/30 text-ink hover:bg-pv-lime/40 dark:border-line-dark dark:text-pv-lime dark:hover:bg-pv-lime/15"
          }`}
        >
          <i
            className={`fa-solid ${u.statusUser === "Aktif" ? "fa-user-slash" : "fa-user-check"} mr-1`}
            aria-hidden="true"
          />
          {u.statusUser === "Aktif" ? "Suspend" : "Aktifkan"}
        </button>
        <button
          type="button"
          onClick={() => hapus(u)}
          disabled={hapusMutasi.isPending}
          title={u.induk ? "Hapus akun pemilik (perlu konfirmasi ekstra)" : "Hapus pengguna"}
          className="cursor-pointer rounded-lg border border-destructive/40 px-2.5 py-1.5 text-xs font-semibold text-destructive transition hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-500/10"
        >
          <i className="fa-solid fa-trash-can mr-1" aria-hidden="true" />
          Hapus
        </button>
      </div>
    );
  }
  const kartu =
    "rounded-3xl border border-line bg-surface p-5 shadow-soft dark:border-line-dark dark:bg-surface-dark";
  return (
    <section className={kartu}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-bold">
            Pengguna Toko <span className="text-ink-faint">({pengguna.length})</span>
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft dark:text-ink-faint">
            Akun yang bisa masuk ke POS milik toko ini — kelola mereka langsung dari panel pengelola.
          </p>
        </div>
        <GlassButton ikon="fa-solid fa-user-plus" onClick={() => setTambahOpen(true)}>
          Tambah Pengguna
        </GlassButton>
      </div>
      {pengguna.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-line py-8 text-center dark:border-line-dark">
          <i className="fa-solid fa-users text-2xl text-ink-faint" aria-hidden="true" />
          <p className="text-sm text-ink-soft dark:text-ink-faint">
            Toko ini belum punya pengguna sama sekali.
          </p>
          <GlassButton ikon="fa-solid fa-user-plus" onClick={() => setTambahOpen(true)}>
            Tambah Pengguna Pertama
          </GlassButton>
        </div>
      ) : (
        <>
          <ul className="mt-3 space-y-3 lg:hidden">
            {pengguna.map((u) => (
              <li
                key={u.id}
                className={`rounded-2xl border p-4 shadow-soft ${
                  u.induk
                    ? "border-pv-lime/40 bg-pv-lime/[0.08] dark:border-pv-lime/25 dark:bg-pv-lime/[0.06]"
                    : "border-line bg-surface dark:border-line-dark dark:bg-surface-dark"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 font-semibold text-ink dark:text-slate-100">
                      {u.namaPengguna}
                      {u.induk && (
                        <span className="rounded-full bg-pv-lime/40 px-2 py-0.5 text-[10px] font-semibold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
                          Pemilik
                        </span>
                      )}
                    </p>
                    {u.namaLengkap && (
                      <p className="mt-0.5 text-xs text-ink-soft dark:text-ink-faint">{u.namaLengkap}</p>
                    )}
                  </div>
                  {u.statusUser === "Aktif" ? (
                    <span className="shrink-0 rounded-full bg-pv-lime px-2.5 py-1 text-xs font-semibold text-pv-ink">
                      Aktif
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-ink-soft dark:bg-white/10 dark:text-slate-300">
                      Nonaktif
                    </span>
                  )}
                </div>
                <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                  <div>
                    <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                      Email
                    </dt>
                    <dd className="mt-0.5 break-all font-data text-xs text-ink dark:text-slate-200">
                      {u.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                      Grup
                    </dt>
                    <dd className="mt-0.5">
                      <span className="rounded-full bg-pv-lime/30 px-2.5 py-1 text-xs font-semibold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
                        {u.grup}
                      </span>
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                      Login Terakhir
                    </dt>
                    <dd className="mt-0.5 text-xs text-ink dark:text-slate-200">
                      <div className="font-data">
                        {u.terakhirLogin ? formatWib(u.terakhirLogin) : "Belum pernah login"}
                      </div>
                      {(u.ipLogin || u.negaraLogin || u.ispLogin || u.deviceLogin) && (
                        <div className="mt-1 text-[11px] leading-relaxed text-ink-faint">
                          {[u.ipLogin, u.negaraLogin, u.ispLogin].filter(Boolean).join(" · ")}
                          {u.deviceLogin && <div>{u.deviceLogin}</div>}
                        </div>
                      )}
                    </dd>
                  </div>
                </dl>
                <div className="mt-3 border-t border-line/70 pt-3 dark:border-line-dark/70">
                  {tombolAksi(u)}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-3 hidden overflow-x-auto lg:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-pv-mist/60 text-left text-xs uppercase tracking-wide text-ink-faint dark:bg-white/[0.03]">
                  <th className="pb-2 pr-3 font-semibold">Pengguna</th>
                  <th className="pb-2 pr-3 font-semibold">Email</th>
                  <th className="pb-2 pr-3 font-semibold">Grup</th>
                  <th className="pb-2 pr-3 font-semibold">Status</th>
                  <th className="pb-2 pr-3 font-semibold">Login Terakhir</th>
                  <th className="pb-2 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {pengguna.map((u) => (
                  <tr
                    key={u.id}
                    className={`border-t border-line transition hover:bg-pv-lime/[0.12] dark:border-line-dark dark:hover:bg-pv-lime/[0.05] ${
                      u.induk ? "bg-pv-lime/[0.08] dark:bg-pv-lime/[0.06]" : ""
                    }`}
                  >
                    <td className="py-2 pr-3">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{u.namaPengguna}</span>
                        {u.induk && (
                          <span className="rounded-full bg-pv-lime/40 px-2 py-0.5 text-[10px] font-semibold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
                            Pemilik
                          </span>
                        )}
                        {u.namaLengkap && (
                          <span className="text-xs text-ink-soft dark:text-ink-faint">({u.namaLengkap})</span>
                        )}
                      </span>
                    </td>
                    <td className="py-2 pr-3 font-data text-xs">{u.email}</td>
                    <td className="py-2 pr-3">
                      <span className="rounded-full bg-pv-lime/30 px-2.5 py-1 text-xs font-semibold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
                        {u.grup}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      {u.statusUser === "Aktif" ? (
                        <span className="rounded-full bg-pv-lime px-2.5 py-1 text-xs font-semibold text-pv-ink">
                          Aktif
                        </span>
                      ) : (
                        <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs font-semibold text-ink-soft dark:bg-white/10 dark:text-slate-300">
                          Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="py-2 pr-3 text-xs">
                      <div className="font-data">
                        {u.terakhirLogin ? formatWib(u.terakhirLogin) : "Belum pernah login"}
                      </div>
                      {(u.ipLogin || u.negaraLogin || u.ispLogin || u.deviceLogin) && (
                        <div className="mt-1 text-[11px] leading-relaxed text-ink-faint">
                          {[u.ipLogin, u.negaraLogin, u.ispLogin].filter(Boolean).join(" · ")}
                          {u.deviceLogin && <div>{u.deviceLogin}</div>}
                        </div>
                      )}
                    </td>
                    <td className="py-2 text-right">{tombolAksi(u)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {/* Modal: tambah pengguna */}
      <GlassModal open={tambahOpen} onClose={() => setTambahOpen(false)} title={`Tambah Pengguna Toko`}>
        <form onSubmit={formBuat.handleSubmit(simpanBuat)} className="space-y-4" noValidate>
          <TextInput
            id="tp-nama"
            label="Nama Lengkap"
            placeholder="Contoh: Budi Santoso"
            error={formBuat.formState.errors.namaLengkap?.message}
            {...formBuat.register("namaLengkap")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              id="tp-user"
              label="Username"
              placeholder="budi"
              error={formBuat.formState.errors.namaPengguna?.message}
              {...formBuat.register("namaPengguna")}
            />
            <SelectInput
              id="tp-grup"
              label="Grup"
              options={opsiGrup}
              error={formBuat.formState.errors.grup?.message}
              {...formBuat.register("grup")}
            />
          </div>
          <TextInput
            id="tp-email"
            type="email"
            label="Email (untuk login)"
            placeholder="budi@contoh.com"
            error={formBuat.formState.errors.email?.message}
            {...formBuat.register("email")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <PasswordInput
              id="tp-pass"
              label="Password"
              placeholder="Min. 8 karakter"
              autoComplete="new-password"
              error={formBuat.formState.errors.kataSandi?.message}
              {...formBuat.register("kataSandi")}
            />
            <PasswordInput
              id="tp-pass2"
              label="Ulangi Password"
              placeholder="Ketik ulang password"
              autoComplete="new-password"
              error={formBuat.formState.errors.ulangiKataSandi?.message}
              {...formBuat.register("ulangiKataSandi")}
            />
          </div>
          <p className="text-xs text-ink-faint">Akun baru dibuat langsung dengan status Aktif.</p>
          <div className="flex justify-end">
            <GlassButton type="submit" disabled={formBuat.formState.isSubmitting || buatMutasi.isPending}>
              Tambah
            </GlassButton>
          </div>
        </form>
      </GlassModal>
      {/* Modal: ubah pengguna (password opsional) */}
      <GlassModal open={editTarget !== null} onClose={() => setEditTarget(null)} title="Ubah Pengguna Toko">
        {editTarget && (
          <form onSubmit={formUbah.handleSubmit(simpanUbah)} className="space-y-4" noValidate>
            <p className="text-xs text-ink-faint">
              Mengubah <span className="font-semibold">{editTarget.namaPengguna}</span> ({editTarget.email})
            </p>
            <TextInput
              id="te-nama"
              label="Nama Lengkap"
              error={formUbah.formState.errors.namaLengkap?.message}
              {...formUbah.register("namaLengkap")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectInput
                id="te-grup"
                label="Grup"
                options={grups.map((g) => ({ value: g, label: g }))}
                error={formUbah.formState.errors.grup?.message}
                {...formUbah.register("grup")}
              />
              <SelectInput
                id="te-status"
                label="Status"
                options={[
                  { value: "Aktif", label: "Aktif" },
                  { value: "Nonaktif", label: "Nonaktif (suspend)" },
                ]}
                error={formUbah.formState.errors.statusUser?.message}
                {...formUbah.register("statusUser")}
              />
            </div>
            <PasswordInput
              id="te-pass"
              label="Password Baru (opsional — reset)"
              placeholder="Kosongkan bila tidak diubah"
              autoComplete="new-password"
              error={formUbah.formState.errors.kataSandiBaru?.message}
              {...formUbah.register("kataSandiBaru")}
            />
            <div className="flex justify-end">
              <GlassButton type="submit" disabled={formUbah.formState.isSubmitting || ubahMutasi.isPending}>
                Simpan
              </GlassButton>
            </div>
          </form>
        )}
      </GlassModal>
    </section>
  );
}
