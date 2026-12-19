"use client";

import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SkeletonTable, EmptyState } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";
import GlassButton from "@/components/ui/GlassButton";
import { ambilJson, type ApiSukses } from "@/lib/queries";

interface Grup {
  id: number;
  namaGrup: string;
}
interface MenuRow {
  id: number;
  kode: string;
  label: string;
  parentId: number | null;
  isParent: boolean;
}
interface IzinRow {
  tampil: boolean;
  simpan: boolean;
  ubah: boolean;
  hapus: boolean;
}
type IzinKey = keyof IzinRow;
interface DataMatrix {
  grups: Grup[];
  grupAktif: string | null;
  menus: MenuRow[];
  aksiKhusus: Array<Omit<MenuRow, "isParent"> & { isParent: boolean }>;
  rows: Record<string, IzinRow>;
  readonly: boolean;
}

const KOLOM: Array<{ field: IzinKey; label: string; keterangan: string }> = [
  { field: "tampil", label: "Tampil", keterangan: "Select" },
  { field: "simpan", label: "Simpan", keterangan: "Insert" },
  { field: "ubah", label: "Ubah", keterangan: "Update" },
  { field: "hapus", label: "Hapus", keterangan: "Delete" },
];

export default function HakAksesMatrix() {
  const qc = useQueryClient();
  const [grup, setGrup] = useState<string>("");
  const [grupBaru, setGrupBaru] = useState("");
  const kunci = ["hakAkses", { grup }];
  const { data, isPending } = useQuery<DataMatrix>({
    queryKey: kunci,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      try {
        const json = await ambilJson<ApiSukses<DataMatrix>>(
          `/api/hak-akses${grup ? `?grup=${encodeURIComponent(grup)}` : ""}`,
          undefined,
          "Gagal memuat data hak akses"
        );
        return json.data;
      } catch (e) {
        toastError(e instanceof Error ? e.message : "Gagal memuat data hak akses");
        throw e;
      }
    },
  });
  const toggleMutasi = useMutation({
    mutationFn: (v: { idGrup: number; menuCode: string; field: IzinKey; value: boolean }) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/hak-akses",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(v),
        },
        "Gagal menyimpan izin"
      ),
    onSuccess: (_json, v) => {
      toastSuccess(`Izin ${v.field} "${v.menuCode}" tersimpan`);
    },
    onError: (e) => {
      toastError(e.message);
      void qc.invalidateQueries({ queryKey: ["hakAkses"] });
    },
  });
  const tambahGrupMutasi = useMutation({
    mutationFn: (nama: string) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/grup",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ namaGrup: nama }),
        },
        "Gagal menambah grup"
      ),
    onSuccess: (_json, nama) => {
      toastSuccess(`Grup "${nama}" dibuat — atur izinnya di bawah`);
      setGrupBaru("");
      setGrup(nama);
      void qc.invalidateQueries({ queryKey: ["hakAkses"] });
    },
    onError: (e) => toastError(e.message),
  });
  const hapusGrupMutasi = useMutation({
    mutationFn: (g: { id: number; namaGrup: string }) =>
      ambilJson<ApiSukses<unknown>>(`/api/grup?id=${g.id}`, { method: "DELETE" }, "Gagal menghapus grup"),
    onSuccess: (_json, g) => {
      toastSuccess("Grup dihapus");
      if (grup === g.namaGrup) setGrup("");
      void qc.invalidateQueries({ queryKey: ["hakAkses"] });
    },
    onError: (e) => toastError(e.message),
  });
  function toggle(menuCode: string, field: IzinKey, value: boolean) {
    if (!data) return;
    const g = data.grups
      .filter((x) => x.namaGrup !== "Developer")
      .find((x) => x.namaGrup === (data.grupAktif ?? ""));
    if (!g) return;
    // Optimistic update
    qc.setQueryData<DataMatrix>(kunci, (old) =>
      old
        ? {
            ...old,
            rows: {
              ...old.rows,
              [menuCode]: {
                ...(old.rows[menuCode] ?? { tampil: false, simpan: false, ubah: false, hapus: false }),
                [field]: value,
              },
            },
          }
        : old
    );
    toggleMutasi.mutate({ idGrup: g.id, menuCode, field, value });
  }
  if (isPending) return <SkeletonTable rows={8} cols={5} />;
  const daftarGrup = data?.grups.filter((g) => g.namaGrup !== "Developer") ?? [];
  if (!data || daftarGrup.length === 0) {
    return (
      <EmptyState
        icon="fa-solid fa-user-shield"
        title="Belum ada grup pengguna"
        description="Buat grup terlebih dahulu di halaman Pengguna."
      />
    );
  }
  function tambahGrup() {
    const nama = grupBaru.trim();
    if (nama.length < 2) {
      toastError("Nama grup minimal 2 karakter");
      return;
    }
    tambahGrupMutasi.mutate(nama);
  }
  async function hapusGrup(g: { id: number; namaGrup: string }) {
    if (g.namaGrup === "Developer") {
      toastError("Grup Developer tidak bisa dihapus");
      return;
    }
    const { confirmHapus } = await import("@/components/ui/swal");
    if (!(await confirmHapus(`Hapus grup "${g.namaGrup}"?`, "Pindahkan dulu penggunanya ke grup lain.")))
      return;
    hapusGrupMutasi.mutate(g);
  }
  const renderBaris = (m: MenuRow & { isParent: boolean }, indent = false) => {
    const izin = data.rows[m.kode];
    return (
      <tr key={m.kode} className="border-b border-line last:border-b-0 dark:border-line-dark/70">
        <td className={`px-5 py-3 text-sm ${indent ? "pl-10" : ""}`}>
          {m.isParent ? (
            <span className="font-heading font-semibold text-primary">
              <i className="fa-solid fa-folder mr-2" aria-hidden="true" />
              {m.label}
            </span>
          ) : (
            <span className={indent ? "text-ink-soft dark:text-slate-300" : "font-medium"}>
              {m.label}
              <span className="ml-2 hidden font-data text-[10px] text-ink-faint sm:inline">{m.kode}</span>
            </span>
          )}
        </td>
        {KOLOM.map((k) => (
          <td key={k.field} className="px-5 py-3 text-center">
            <input
              type="checkbox"
              checked={izin?.[k.field] ?? false}
              disabled={data.readonly || (m.isParent && k.field !== "tampil")}
              onChange={(e) => toggle(m.kode, k.field, e.target.checked)}
              aria-label={`${k.label} untuk ${m.label}`}
              className="h-4.5 w-4.5 h-[18px] w-[18px] cursor-pointer accent-primary"
            />
          </td>
        ))}
      </tr>
    );
  };
  const indukList = data.menus.filter((m) => m.parentId === null);
  const anakDari = (parentId: number) => data.menus.filter((m) => m.parentId === parentId);
  return (
    <div className="space-y-4">
      {/* Pilih grup */}
      <div className="flex flex-wrap items-center gap-2">
        {daftarGrup.map((g) => (
          <span
            key={g.id}
            className="inline-flex items-center overflow-hidden rounded-full border border-pv-ink/20 dark:border-line-dark"
          >
            <button
              type="button"
              onClick={() => setGrup(g.namaGrup)}
              className={`cursor-pointer px-4 py-2 text-sm font-semibold transition ${
                g.namaGrup === (data.grupAktif ?? "")
                  ? "bg-pv-lime text-pv-ink"
                  : "bg-surface hover:bg-pv-mist dark:bg-surface-dark dark:hover:bg-surface-muted/10"
              }`}
            >
              <i className="fa-solid fa-users-gear mr-2 opacity-70" aria-hidden="true" />
              {g.namaGrup}
            </button>
            {!data.readonly && g.namaGrup !== "Developer" && (
              <button
                type="button"
                onClick={() => hapusGrup(g)}
                aria-label={`Hapus grup ${g.namaGrup}`}
                title="Hapus grup"
                className="h-full cursor-pointer border-l border-pv-ink/15 px-2.5 py-2 text-xs text-ink-faint transition hover:bg-destructive/10 hover:text-destructive dark:border-line-dark"
              >
                <i className="fa-solid fa-trash-can" aria-hidden="true" />
              </button>
            )}
          </span>
        ))}
        {!data.readonly && (
          <span className="flex items-center gap-1.5">
            <input
              value={grupBaru}
              onChange={(e) => setGrupBaru(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && tambahGrup()}
              placeholder="Grup baru…"
              aria-label="Nama grup baru"
              className="w-36 rounded-[14px] border border-dashed border-pv-ink/30 bg-surface px-3 py-2 text-sm placeholder:text-ink-faint focus:border-pv-ink focus:outline-none focus:ring-2 focus:ring-pv-lime/70 dark:border-line-dark dark:bg-surface-dark"
            />
            <GlassButton ikon="fa-solid fa-plus" onClick={tambahGrup} className="!px-3 !py-2 !text-xs">
              Grup
            </GlassButton>
          </span>
        )}
      </div>
      {data.readonly && (
        <div
          className="rounded-2xl border border-amber-300/50 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300"
          role="note"
        >
          <i className="fa-solid fa-lock mr-2" aria-hidden="true" />
          Kamu hanya bisa melihat — tidak punya izin mengubah hak akses.
        </div>
      )}
      <div className="overflow-x-auto rounded-3xl border border-line bg-surface shadow-soft dark:border-line-dark dark:bg-surface-dark">
        <table className="w-full min-w-[600px] text-left">
          <thead>
            <tr className="border-b border-line bg-pv-mist/60 text-xs uppercase tracking-wider text-ink-soft dark:border-line-dark dark:bg-white/[0.03] dark:text-ink-faint">
              <th className="px-5 py-3.5 font-heading">Menu</th>
              {KOLOM.map((k) => (
                <th key={k.field} className="px-5 py-3.5 text-center font-heading">
                  {k.label}
                  <span className="block font-normal normal-case tracking-normal opacity-60">
                    {k.keterangan}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {indukList.map((induk) => {
              const anak = anakDari(induk.id);
              if (anak.length === 0) return renderBaris(induk);
              return (
                <>
                  {renderBaris({ ...induk, isParent: true })}
                  {anak.map((c) => renderBaris(c, true))}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Izin aksi khusus */}
      <h3 className="pt-2 font-heading text-base font-semibold text-ink-soft dark:text-slate-300">
        <i className="fa-solid fa-key mr-2 text-primary" aria-hidden="true" />
        Izin Aksi Khusus
      </h3>
      <div className="overflow-x-auto rounded-3xl border border-line bg-surface shadow-soft dark:border-line-dark dark:bg-surface-dark">
        <table className="w-full min-w-[600px] text-left">
          <thead>
            <tr className="border-b border-line bg-pv-mist/60 text-xs uppercase tracking-wider text-ink-soft dark:border-line-dark dark:bg-white/[0.03] dark:text-ink-faint">
              <th className="px-5 py-3.5 font-heading">Aksi</th>
              {KOLOM.map((k) => (
                <th key={k.field} className="px-5 py-3.5 text-center font-heading">
                  {k.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{data.aksiKhusus.map((a) => renderBaris(a))}</tbody>
        </table>
      </div>
    </div>
  );
}
