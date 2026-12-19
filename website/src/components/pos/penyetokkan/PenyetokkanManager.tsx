"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import GlassModal from "@/components/ui/GlassModal";
import { EmptyState, SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";
import { tanggalWib } from "@/lib/format";
import { ambilJson, useApiList, type ApiSukses } from "@/lib/queries";

interface BarangPilih {
  id: number;
  kdBarang: string;
  namaBarang: string;
  stok: number;
}
interface Baris {
  idBarang: number;
  nama: string;
  qty: number;
}
interface Riwayat {
  id: number;
  kdPenyetokkan: string;
  tglWktNyetok: string | null;
  usernameNyetok: string | null;
  totalInputanNyetok: number;
}

/** Form penyetokan + riwayat nyetok (Fase 3.7). */
export default function PenyetokkanManager() {
  const qc = useQueryClient();
  const { data: barangList, isPending: barangPending } = useApiList<BarangPilih>(
    ["penyetokkan", "barang"],
    "/api/kasir/barang"
  );
  const { data: riwayat, isPending: riwayatPending } = useApiList<Riwayat>(
    ["penyetokkan"],
    "/api/penyetokkan"
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [baris, setBaris] = useState<Baris[]>([]);
  const simpanMutasi = useMutation({
    mutationFn: async (items: { idBarang: number; qty: number }[]) =>
      ambilJson<ApiSukses<{ kode: string; totalInputan: number }>>(
        "/api/penyetokkan",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
        },
        "Gagal menyimpan"
      ),
    onSuccess: (json) => {
      toastSuccess(`Penyetokkan ${json.data.kode} tersimpan (+${json.data.totalInputan} item)`);
      setModalOpen(false);
      setBaris([]);
      void qc.invalidateQueries({ queryKey: ["penyetokkan"] });
    },
    onError: (e) => toastError(e.message),
  });
  function simpan() {
    simpanMutasi.mutate(baris.map((b) => ({ idBarang: b.idBarang, qty: b.qty })));
  }
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <GlassButton ikon="fa-solid fa-boxes-packing" onClick={() => setModalOpen(true)}>
          Nyetok Barang
        </GlassButton>
      </div>
      <h2 className="font-heading text-lg font-semibold">
        <i className="fa-solid fa-clock-rotate-left mr-2 text-primary" aria-hidden="true" />
        Riwayat Penyetokkan
      </h2>
      {riwayatPending ? (
        <SkeletonTable rows={4} cols={4} />
      ) : (riwayat ?? []).length === 0 ? (
        <EmptyState
          icon="fa-solid fa-boxes-stacked"
          title="Belum ada penyetokkan"
          description="Riwayat nyetok barang akan tampil di sini."
        />
      ) : (
        <>
          <ul className="space-y-3 lg:hidden">
            {(riwayat ?? []).map((r) => (
              <li
                key={r.id}
                className="rounded-2xl border border-line bg-surface p-4 shadow-soft dark:border-line-dark dark:bg-surface-dark"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-data text-xs text-ink-soft dark:text-ink-faint">{r.kdPenyetokkan}</p>
                  <span className="rounded-full bg-pv-lime/30 px-2.5 py-1 font-data text-xs font-semibold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
                    +{r.totalInputanNyetok} item
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                  <div>
                    <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                      Tanggal
                    </dt>
                    <dd className="mt-0.5 break-words text-sm text-ink dark:text-slate-200">
                      {tanggalWib(r.tglWktNyetok)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                      Operator
                    </dt>
                    <dd className="mt-0.5 break-words text-sm text-ink dark:text-slate-200">
                      {r.usernameNyetok ?? "-"}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          <GlassCard className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-pv-mist/60 text-xs uppercase text-ink-soft dark:border-line-dark dark:bg-white/[0.03] dark:text-ink-faint">
                  <th className="px-5 py-3 font-heading">Kode</th>
                  <th className="px-5 py-3 font-heading">Tanggal</th>
                  <th className="px-5 py-3 font-heading">Operator</th>
                  <th className="px-5 py-3 text-center font-heading">Total Input</th>
                </tr>
              </thead>
              <tbody>
                {(riwayat ?? []).map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-line transition-colors last:border-b-0 hover:bg-pv-lime/[0.12] dark:border-line-dark/70 dark:hover:bg-pv-lime/[0.05]"
                  >
                    <td className="px-5 py-3 font-data text-xs">{r.kdPenyetokkan}</td>
                    <td className="px-5 py-3">{tanggalWib(r.tglWktNyetok)}</td>
                    <td className="px-5 py-3">{r.usernameNyetok ?? "-"}</td>
                    <td className="px-5 py-3 text-center font-data font-semibold">{r.totalInputanNyetok}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
        </>
      )}
      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title="Nyetok Barang" size="lg">
        {barangPending || !barangList ? (
          <SkeletonTable rows={3} cols={3} />
        ) : (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-soft dark:text-slate-300">
                Pilih Barang
              </label>
              <select
                aria-label="Pilih barang untuk disetok"
                value=""
                onChange={(e) => {
                  const b = barangList.find((x) => x.id === Number(e.target.value));
                  if (b && !baris.some((x) => x.idBarang === b.id)) {
                    setBaris((p) => [...p, { idBarang: b.id, nama: b.namaBarang, qty: 1 }]);
                  }
                  e.target.value = "";
                }}
                className="w-full cursor-pointer appearance-none rounded-[14px] border border-line bg-surface px-4 py-2.5 text-sm focus:border-pv-ink focus:outline-none focus:ring-2 focus:ring-pv-lime/60 dark:border-line-dark dark:bg-surface-dark dark:text-slate-100"
              >
                <option value="">— Pilih barang —</option>
                {barangList.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.kdBarang} · {b.namaBarang} (stok sekarang {b.stok})
                  </option>
                ))}
              </select>
            </div>
            {baris.length === 0 ? (
              <EmptyState icon="fa-solid fa-plus" title="Belum ada item" />
            ) : (
              baris.map((b) => (
                <div
                  key={b.idBarang}
                  className="flex items-center gap-3 rounded-xl border border-line p-3 dark:border-line-dark"
                >
                  <span className="flex-1 truncate text-sm font-semibold">{b.nama}</span>
                  <input
                    type="number"
                    min={1}
                    value={b.qty}
                    onChange={(e) =>
                      setBaris((p) =>
                        p.map((x) =>
                          x.idBarang === b.idBarang ? { ...x, qty: Math.max(1, Number(e.target.value)) } : x
                        )
                      )
                    }
                    aria-label={`Qty masuk ${b.nama}`}
                    className="w-20 rounded-lg border border-line px-2 py-1.5 font-data dark:border-line-dark dark:bg-surface-dark"
                  />
                  <button
                    type="button"
                    onClick={() => setBaris((p) => p.filter((x) => x.idBarang !== b.idBarang))}
                    aria-label={`Hapus ${b.nama}`}
                    className="cursor-pointer rounded-md p-1.5 text-ink-faint hover:text-destructive"
                  >
                    <i className="fa-solid fa-xmark" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
            <div className="flex justify-end gap-2">
              <GlassButton varian="ghost" onClick={() => setModalOpen(false)}>
                Batal
              </GlassButton>
              <GlassButton
                ikon="fa-solid fa-floppy-disk"
                onClick={simpan}
                disabled={simpanMutasi.isPending || baris.length === 0}
              >
                {simpanMutasi.isPending ? "Menyimpan…" : "Simpan Penyetokkan"}
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
}
