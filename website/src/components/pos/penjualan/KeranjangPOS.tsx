"use client";

import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import { hargaSetelahDiskon, hitungTotal, rupiah, type KeranjangItem } from "@/lib/types/transaksi";

interface KeranjangPOSProps {
  items: KeranjangItem[];
  onUbahQty: (idBarang: number, qty: number) => void;
  onUbahDisc: (idBarang: number, disc: number) => void;
  onHapus: (idBarang: number) => void;
  onBayar: () => void;
}

/** Panel keranjang kasir: qty, diskon item, subtotal. */
export default function KeranjangPOS({ items, onUbahQty, onUbahDisc, onHapus, onBayar }: KeranjangPOSProps) {
  const total = items.reduce((a, it) => a + hitungTotal(it), 0);
  return (
    <GlassCard className="flex h-full flex-col p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold">
          <i className="fa-solid fa-basket-shopping mr-2 text-pv-ink dark:text-pv-lime" aria-hidden="true" />
          Keranjang
        </h2>
        <span className="rounded-full bg-pv-lime/30 px-2.5 py-1 text-xs font-bold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
          {items.reduce((a, i) => a + i.qty, 0)} item
        </span>
      </div>
      <div className="max-h-[46vh] flex-1 space-y-2 overflow-y-auto lg:max-h-none">
        {items.length === 0 && (
          <p className="py-10 text-center text-sm text-ink-faint dark:text-ink-soft">
            <i className="fa-solid fa-hand-pointer mb-3 block text-2xl" aria-hidden="true" />
            Klik barang di kiri untuk menambah ke keranjang.
          </p>
        )}
        {items.map((it) => (
          <div
            key={it.idBarang}
            className="rounded-xl border border-line bg-surface-muted p-3 dark:border-line-dark dark:bg-white/[0.04]"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 flex-1 truncate text-sm font-semibold">{it.nama}</p>
              <button
                type="button"
                onClick={() => onHapus(it.idBarang)}
                aria-label={`Hapus ${it.nama} dari keranjang`}
                className="cursor-pointer rounded-md p-1 text-ink-faint hover:text-destructive"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>
            <p className="font-data text-xs text-ink-faint">
              {it.disc > 0 ? (
                <>
                  <s className="mr-1.5">{rupiah(it.harga)}</s>
                  <span className="font-semibold text-ink dark:text-slate-200">
                    {rupiah(hargaSetelahDiskon(it.harga, it.disc))}
                  </span>
                </>
              ) : (
                rupiah(it.harga)
              )}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onUbahQty(it.idBarang, it.qty - 1)}
                  aria-label="Kurangi jumlah"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-xs hover:bg-pv-lime/40 dark:border-line-dark dark:bg-white/10 dark:hover:bg-pv-lime/20"
                >
                  −
                </button>
                <span className="w-9 text-center font-data text-sm">{it.qty}</span>
                <button
                  type="button"
                  onClick={() => onUbahQty(it.idBarang, Math.min(it.qty + 1, it.stokTersedia))}
                  aria-label="Tambah jumlah"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-xs hover:bg-pv-lime/40 dark:border-line-dark dark:bg-white/10 dark:hover:bg-pv-lime/20"
                >
                  +
                </button>
              </div>
              <span className="text-xs text-ink-faint">Disc %</span>
              <input
                type="number"
                min={0}
                max={100}
                value={it.disc}
                onChange={(e) => onUbahDisc(it.idBarang, Math.min(100, Math.max(0, Number(e.target.value))))}
                aria-label={`Diskon persen untuk ${it.nama}`}
                className="w-14 rounded-lg border border-line bg-surface px-2 py-1 font-data text-xs focus:border-pv-ink focus:outline-none focus:ring-2 focus:ring-pv-lime/60 dark:border-line-dark dark:bg-surface-dark dark:focus:border-pv-lime"
              />
              <span className="ml-auto font-data text-sm font-semibold">{rupiah(hitungTotal(it))}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 border-t border-line pt-3 dark:border-line-dark">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-ink-soft dark:text-ink-faint">Total</span>
          <span className="font-heading text-xl font-semibold text-ink dark:text-white">{rupiah(total)}</span>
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
