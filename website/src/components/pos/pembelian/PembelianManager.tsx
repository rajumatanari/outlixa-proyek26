"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { RupiahInput, SelectInput } from "@/components/ui/form/Inputs";
import { EmptyState, Skeleton } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, alertInfo } from "@/components/ui/swal";
import { ambilJson, useApiList, type ApiSukses } from "@/lib/queries";
import RiwayatTransaksi from "@/components/pos/transaksi/RiwayatTransaksi";

interface BarangPilih {
  id: number;
  kdBarang: string;
  namaBarang: string;
  stok: number;
}
interface Opsi {
  value: string;
  label: string;
}
interface ItemBaris {
  idBarang: number;
  nama: string;
  qty: number;
  hargaBeli: number;
}

/** Orkestrator pembelian: form baru + riwayat + saran review Setting Harga. */
export default function PembelianManager() {
  const qc = useQueryClient();
  const { data: barangList = [], isPending: barangPending } = useApiList<BarangPilih>(
    ["barang"],
    "/api/barang"
  );
  const { data: supplierOpsi } = useApiList<{ id: number; namaSuplier: string }, Opsi>(
    ["supplier", "opsi"],
    "/api/supplier",
    {
      peta: (rows) => [
        { value: "", label: "— Tanpa supplier —" },
        ...rows.map((s) => ({ value: String(s.id), label: s.namaSuplier })),
      ],
    }
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [idSuplier, setIdSuplier] = useState("");
  const [baris, setBaris] = useState<ItemBaris[]>([]);
  function tambahBaris(b: BarangPilih) {
    if (baris.some((x) => x.idBarang === b.id)) return;
    setBaris((p) => [...p, { idBarang: b.id, nama: b.namaBarang, qty: 1, hargaBeli: 0 }]);
  }
  const inputQty = (b: ItemBaris, penuh = false) => (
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
      aria-label={`Qty ${b.nama}`}
      className={`${
        penuh ? "w-full" : "w-16"
      } rounded-[10px] border border-line px-2 py-1 font-data focus:border-pv-ink focus:outline-none focus:ring-2 focus:ring-pv-lime/60 dark:border-line-dark dark:bg-surface-dark`}
    />
  );
  const inputHarga = (b: ItemBaris, penuh = false) => (
    <RupiahInput
      value={b.hargaBeli}
      onChange={(nilai) =>
        setBaris((p) =>
          p.map((x) => (x.idBarang === b.idBarang ? { ...x, hargaBeli: nilai } : x))
        )
      }
      aria-label={`Harga beli ${b.nama}`}
      wrapperClassName={penuh ? "w-full" : "w-36"}
    />
  );
  const tombolHapus = (b: ItemBaris) => (
    <button
      type="button"
      onClick={() => setBaris((p) => p.filter((x) => x.idBarang !== b.idBarang))}
      aria-label={`Hapus ${b.nama}`}
      className="cursor-pointer rounded-md p-1.5 text-ink-faint hover:text-destructive"
    >
      <i className="fa-solid fa-xmark" aria-hidden="true" />
    </button>
  );
  const simpanMutasi = useMutation({
    mutationFn: () =>
      ambilJson<ApiSukses<{ kode: string }>>(
        "/api/pembelian",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idSuplier: idSuplier ? Number(idSuplier) : null,
            items: baris.map((b) => ({ idBarang: b.idBarang, qty: b.qty, hargaBeli: b.hargaBeli })),
          }),
        },
        "Gagal menyimpan pembelian"
      ),
    onSuccess: (json) => {
      toastSuccess(`Pembelian ${json.data.kode} tersimpan — stok bertambah`);
      setBaris([]);
      setModalOpen(false);
      void qc.invalidateQueries({ queryKey: ["pembelian"] });
      void qc.invalidateQueries({ queryKey: ["transaksi"] });
      void qc.invalidateQueries({ queryKey: ["barang"] });
      // Alur sistem lama §2.2: notifikasi review Setting Harga
      alertInfo(
        "Review Setting Harga",
        "Harga modal barang telah diperbarui dari pembelian ini. Jangan lupa tinjau harga jual di menu Setting Harga!"
      );
    },
    onError: (e) => toastError(e.message),
  });
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <GlassButton ikon="fa-solid fa-plus" onClick={() => setModalOpen(true)}>
          Pembelian Baru
        </GlassButton>
      </div>
      <section>
        <h2 className="mb-3 font-heading text-lg font-semibold">
          <i className="fa-solid fa-clock-rotate-left mr-2 text-primary" aria-hidden="true" />
          Riwayat Pembelian
        </h2>
        <RiwayatTransaksi apiPath="/api/pembelian" kodeField="kdTansaksiBeli" judul="Pembelian" bolehHapus />
      </section>
      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title="Transaksi Pembelian" size="lg">
        {barangPending ? (
          <div className="space-y-3">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <div className="space-y-4">
            <SelectInput
              id="supplier"
              label="Supplier"
              options={supplierOpsi ?? []}
              value={idSuplier}
              onChange={(e) => setIdSuplier(e.target.value)}
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink-soft dark:text-slate-300">
                Tambah Barang
              </label>
              <select
                aria-label="Pilih barang untuk pembelian"
                value=""
                onChange={(e) => {
                  const b = barangList.find((x) => x.id === Number(e.target.value));
                  if (b) tambahBaris(b);
                  e.target.value = "";
                }}
                className="w-full cursor-pointer appearance-none rounded-[14px] border border-line bg-surface px-4 py-2.5 text-sm focus:border-pv-ink focus:outline-none focus:ring-2 focus:ring-pv-lime/60 dark:border-line-dark dark:bg-surface-dark dark:text-slate-100"
              >
                <option value="">— Pilih barang —</option>
                {barangList.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.kdBarang} · {b.namaBarang} (stok {b.stok})
                  </option>
                ))}
              </select>
            </div>
            {baris.length === 0 ? (
              <EmptyState
                icon="fa-solid fa-bag-shopping"
                title="Belum ada item"
                description="Pilih barang di atas untuk ditambahkan."
              />
            ) : (
              <>
                <ul className="space-y-3 lg:hidden">
                  {baris.map((b) => (
                    <li
                      key={b.idBarang}
                      className="rounded-2xl border border-line bg-surface p-4 shadow-soft dark:border-line-dark dark:bg-surface-dark"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 font-medium text-ink dark:text-slate-200">{b.nama}</p>
                        {tombolHapus(b)}
                      </div>
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="block">
                          <span className="mb-1.5 block text-xs font-medium text-ink-soft dark:text-slate-300">
                            Qty
                          </span>
                          {inputQty(b, true)}
                        </label>
                        <div>
                          <span className="mb-1.5 block text-xs font-medium text-ink-soft dark:text-slate-300">
                            Harga Beli
                          </span>
                          {inputHarga(b, true)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="hidden overflow-x-auto rounded-2xl border border-line dark:border-line-dark lg:block">
                  <table className="w-full min-w-[520px] text-sm">
                    <thead>
                      <tr className="border-b bg-pv-mist/60 text-xs uppercase text-ink-soft dark:border-line-dark dark:bg-white/[0.03] dark:text-ink-faint">
                        <th className="px-3 py-2.5 text-left font-heading">Barang</th>
                        <th className="px-3 py-2.5 font-heading">Qty</th>
                        <th className="px-3 py-2.5 font-heading">Harga Beli</th>
                        <th className="px-3 py-2.5" />
                      </tr>
                    </thead>
                    <tbody>
                      {baris.map((b) => (
                        <tr
                          key={b.idBarang}
                          className="border-b transition-colors last:border-b-0 hover:bg-pv-lime/[0.12] dark:border-line-dark/70 dark:hover:bg-pv-lime/[0.05]"
                        >
                          <td className="px-3 py-2 font-medium">{b.nama}</td>
                          <td className="px-3 py-2 text-center">{inputQty(b)}</td>
                          <td className="px-3 py-2">{inputHarga(b)}</td>
                          <td className="px-3 py-2 text-right">{tombolHapus(b)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            <div className="flex justify-end gap-2">
              <GlassButton varian="ghost" onClick={() => setModalOpen(false)}>
                Batal
              </GlassButton>
              <GlassButton
                ikon="fa-solid fa-floppy-disk"
                onClick={() => simpanMutasi.mutate()}
                disabled={simpanMutasi.isPending || baris.length === 0}
              >
                {simpanMutasi.isPending ? "Menyimpan…" : "Simpan Pembelian"}
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
}
