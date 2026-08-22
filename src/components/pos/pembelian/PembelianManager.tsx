"use client";

import { useCallback, useEffect, useState } from "react";
import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import GlassModal from "@/components/ui/GlassModal";
import { SelectInput } from "@/components/ui/form/Inputs";
import { EmptyState, Skeleton } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, alertInfo } from "@/components/ui/swal";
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
  const [barangList, setBarangList] = useState<BarangPilih[] | null>(null);
  const [supplierOpsi, setSupplierOpsi] = useState<Opsi[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [idSuplier, setIdSuplier] = useState("");
  const [baris, setBaris] = useState<ItemBaris[]>([]);
  const [loading, setLoading] = useState(false);

  const muatOpsi = useCallback(async () => {
    try {
      const [resB, resS] = await Promise.all([fetch("/api/kasir/barang"), fetch("/api/supplier")]);
      const jsonB = await resB.json();
      if (jsonB.ok) setBarangList(jsonB.data);
      const jsonS = await resS.json();
      if (jsonS.ok) {
        setSupplierOpsi([
          { value: "", label: "— Tanpa supplier —" },
          ...jsonS.data.map((s: { id: number; namaSuplier: string }) => ({
            value: String(s.id),
            label: s.namaSuplier,
          })),
        ]);
      }
    } catch {
      toastError("Gagal memuat data awal");
    }
  }, []);

  useEffect(() => {
    void muatOpsi();
  }, [muatOpsi]);

  function tambahBaris(b: BarangPilih) {
    if (baris.some((x) => x.idBarang === b.id)) return;
    setBaris((p) => [...p, { idBarang: b.id, nama: b.namaBarang, qty: 1, hargaBeli: 0 }]);
  }

  async function simpan() {
    setLoading(true);
    try {
      const res = await fetch("/api/pembelian", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idSuplier: idSuplier ? Number(idSuplier) : null,
          items: baris.map((b) => ({ idBarang: b.idBarang, qty: b.qty, hargaBeli: b.hargaBeli })),
        }),
      });
      const json = await res.json();
      if (!json.ok) {
        toastError(json.pesan ?? "Gagal menyimpan pembelian");
        return;
      }
      toastSuccess(`Pembelian ${json.data.kode} tersimpan — stok bertambah`);
      setBaris([]);
      setModalOpen(false);
      // Alur sistem lama §2.2: notifikasi review Setting Harga
      alertInfo(
        "Review Setting Harga",
        "Harga modal barang telah diperbarui dari pembelian ini. Jangan lupa tinjau harga jual di menu Setting Harga!",
      );
    } catch {
      toastError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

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
        <RiwayatTransaksi
          apiPath="/api/pembelian"
          kodeField="kdTansaksiBeli"
          judul="Pembelian"
          bolehHapus
        />
      </section>

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title="Transaksi Pembelian" size="lg">
        {barangList === null ? (
          <div className="space-y-3">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <div className="space-y-4">
            <SelectInput
              id="supplier"
              label="Supplier"
              options={supplierOpsi}
              value={idSuplier}
              onChange={(e) => setIdSuplier(e.target.value)}
            />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">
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
                className="w-full cursor-pointer appearance-none rounded-xl border border-slate-300/70 bg-white/70 px-4 py-2.5 text-sm dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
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
              <EmptyState icon="fa-solid fa-bag-shopping" title="Belum ada item" description="Pilih barang di atas untuk ditambahkan." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-black/5 dark:border-white/10">
                <table className="w-full min-w-[520px] text-sm">
                  <thead>
                    <tr className="border-b text-xs uppercase text-slate-500 dark:border-white/10 dark:text-slate-400">
                      <th className="px-3 py-2.5 text-left font-heading">Barang</th>
                      <th className="px-3 py-2.5 font-heading">Qty</th>
                      <th className="px-3 py-2.5 font-heading">Harga Beli</th>
                      <th className="px-3 py-2.5" />
                    </tr>
                  </thead>
                  <tbody>
                    {baris.map((b) => (
                      <tr key={b.idBarang} className="border-b last:border-b-0 dark:border-white/5">
                        <td className="px-3 py-2 font-medium">{b.nama}</td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="number"
                            min={1}
                            value={b.qty}
                            onChange={(e) =>
                              setBaris((p) =>
                                p.map((x) =>
                                  x.idBarang === b.idBarang ? { ...x, qty: Math.max(1, Number(e.target.value)) } : x,
                                ),
                              )
                            }
                            aria-label={`Qty ${b.nama}`}
                            className="w-16 rounded-lg border border-black/10 px-2 py-1 font-data dark:border-white/10 dark:bg-white/5"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            value={b.hargaBeli || ""}
                            placeholder="0"
                            onChange={(e) =>
                              setBaris((p) =>
                                p.map((x) =>
                                  x.idBarang === b.idBarang ? { ...x, hargaBeli: Math.max(0, Number(e.target.value)) } : x,
                                ),
                              )
                            }
                            aria-label={`Harga beli ${b.nama}`}
                            className="w-28 rounded-lg border border-black/10 px-2 py-1 font-data dark:border-white/10 dark:bg-white/5"
                          />
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => setBaris((p) => p.filter((x) => x.idBarang !== b.idBarang))}
                            aria-label={`Hapus ${b.nama}`}
                            className="cursor-pointer rounded-md p-1.5 text-slate-400 hover:text-destructive"
                          >
                            <i className="fa-solid fa-xmark" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <GlassButton varian="ghost" onClick={() => setModalOpen(false)}>
                Batal
              </GlassButton>
              <GlassButton ikon="fa-solid fa-floppy-disk" onClick={simpan} disabled={loading || baris.length === 0}>
                {loading ? "Menyimpan…" : "Simpan Pembelian"}
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
}
