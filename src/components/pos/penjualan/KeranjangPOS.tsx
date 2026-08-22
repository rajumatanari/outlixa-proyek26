"use client";

import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import { hitungTotal, rupiah, type KeranjangItem } from "@/lib/types/transaksi";

interface KeranjangPOSProps {
  items: KeranjangItem[];
  onUbahQty: (idBarang: number, qty: number) => void;
  onUbahDisc: (idBarang: number, disc: number) => void;
  onHapus: (idBarang: number) => void;
  onBayar: () => void;
}

/** Panel keranjang kasir: qty, diskon item, subtotal. */
export default function KeranjangPOS({
  items,
  onUbahQty,
  onUbahDisc,
  onHapus,
  onBayar,
}: KeranjangPOSProps) {
  const total = items.reduce((a, it) => a + hitungTotal(it), 0);

  return (
    <GlassCard className="flex h-full flex-col p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold">
          <i className="fa-solid fa-basket-shopping mr-2 text-primary" aria-hidden="true" />
          Keranjang
        </h2>
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
          {items.reduce((a, i) => a + i.qty, 0)} item
        </span>
      </div>

      <div className="max-h-[46vh] flex-1 space-y-2 overflow-y-auto lg:max-h-none">
        {items.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-400 dark:text-slate-500">
            <i className="fa-solid fa-hand-pointer mb-3 block text-2xl" aria-hidden="true" />
            Klik barang di kiri untuk menambah ke keranjang.
          </p>
        )}
        {items.map((it) => (
          <div key={it.idBarang} className="rounded-xl border border-black/5 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 flex-1 truncate text-sm font-semibold">{it.nama}</p>
              <button
                type="button"
                onClick={() => onHapus(it.idBarang)}
                aria-label={`Hapus ${it.nama} dari keranjang`}
                className="cursor-pointer rounded-md p-1 text-slate-400 hover:text-destructive"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>
            <p className="font-data text-xs text-slate-400">{rupiah(it.harga)}</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onUbahQty(it.idBarang, it.qty - 1)}
                  aria-label="Kurangi jumlah"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-black/10 bg-white text-xs hover:bg-slate-50 dark:border-white/10 dark:bg-white/10"
                >
                  −
                </button>
                <span className="w-9 text-center font-data text-sm">{it.qty}</span>
                <button
                  type="button"
                  onClick={() => onUbahQty(it.idBarang, Math.min(it.qty + 1, it.stokTersedia))}
                  aria-label="Tambah jumlah"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-black/10 bg-white text-xs hover:bg-slate-50 dark:border-white/10 dark:bg-white/10"
                >
                  +
                </button>
              </div>
              <span className="text-xs text-slate-400">Disc %</span>
              <input
                type="number"
                min={0}
                max={100}
                value={it.disc}
                onChange={(e) => onUbahDisc(it.idBarang, Math.min(100, Math.max(0, Number(e.target.value))))}
                aria-label={`Diskon persen untuk ${it.nama}`}
                className="w-14 rounded-lg border border-black/10 bg-white/70 px-2 py-1 font-data text-xs focus:border-primary focus:outline-none dark:border-white/10 dark:bg-white/5"
              />
              <span className="ml-auto font-data text-sm font-semibold">{rupiah(hitungTotal(it))}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 border-t border-black/5 pt-3 dark:border-white/10">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-slate-500 dark:text-slate-400">Total</span>
          <span className="font-heading text-xl font-bold text-primary">{rupiah(total)}</span>
        </div>
        <GlassButton
          ikon="fa-solid fa-cash-register"
          disabled={items.length === 0}
          onClick={onBayar}
          className="w-full"
        >
          Bayar
        </GlassButton>
      </div>
    </GlassCard>
  );
}
