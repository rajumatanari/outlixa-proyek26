"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import moment from "moment-timezone";
import BayarModal from "./BayarModal";
import KasirGrid from "./KasirGrid";
import KeranjangPOS from "./KeranjangPOS";
import StrukModal, { type DataStruk } from "./StrukModal";
import { TZ } from "@/lib/format";
import { useApiList } from "@/lib/queries";
import { hargaSetelahDiskon, hitungTotal, type BarangKasir, type KeranjangItem } from "@/lib/types/transaksi";

interface KasirPOSProps {
  namaToko: string;
  kasir: string;
}

/** Orkestrator kasir: grid barang + keranjang + bayar + struk. */
export default function KasirPOS({ namaToko, kasir }: KasirPOSProps) {
  const queryClient = useQueryClient();
  const { data: barang } = useApiList<BarangKasir>(["kasirBarang"], "/api/kasir/barang");
  const [keranjang, setKeranjang] = useState<KeranjangItem[]>([]);
  const [bayarOpen, setBayarOpen] = useState(false);
  const [struk, setStruk] = useState<DataStruk | null>(null);
  function tambah(b: BarangKasir) {
    setKeranjang((prev) => {
      const ada = prev.find((i) => i.idBarang === b.id);
      if (ada) {
        if (ada.qty >= b.stok) return prev;
        return prev.map((i) => (i.idBarang === b.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          idBarang: b.id,
          kdBarang: b.kdBarang,
          nama: b.namaBarang,
          harga: parseFloat(b.hargaJual || "0"),
          qty: 1,
          disc: b.potongan ?? 0,
          stokTersedia: b.stok,
        },
      ];
    });
  }
  function ubahQty(idBarang: number, qty: number) {
    if (qty <= 0) {
      setKeranjang((p) => p.filter((i) => i.idBarang !== idBarang));
      return;
    }
    setKeranjang((p) => p.map((i) => (i.idBarang === idBarang ? { ...i, qty } : i)));
  }
  async function sukses(hasil: { kode: string; subTotal: number; kembalian: number; metode: string }) {
    setBayarOpen(false);
    const items = keranjang.map((i) => ({
      nama: i.nama,
      qty: i.qty,
      harga: hargaSetelahDiskon(i.harga, i.disc),
      disc: i.disc,
      total: hitungTotal(i),
    }));
    // Ambil nilai bayar terakhir dari modal — cukup hitung: kembalian+total utk tunai
    const total = hasil.subTotal;
    const bayar = total + hasil.kembalian;
    setStruk({
      kode: hasil.kode,
      tanggal: moment.tz(TZ).format("DD/MM/YYYY HH:mm"),
      kasir,
      items,
      total,
      bayar,
      kembalian: hasil.kembalian,
      metode: hasil.metode,
      namaToko,
    });
    setKeranjang([]);
    void queryClient.invalidateQueries({ queryKey: ["kasirBarang"] });
    void queryClient.invalidateQueries({ queryKey: ["barang"] });
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <KasirGrid barang={barang ?? null} onPilih={tambah} />
      <div className="lg:sticky lg:top-20 lg:self-start">
        <KeranjangPOS
          items={keranjang}
          onUbahQty={ubahQty}
          onUbahDisc={(id, disc) =>
            setKeranjang((p) => p.map((i) => (i.idBarang === id ? { ...i, disc } : i)))
          }
          onHapus={(id) => setKeranjang((p) => p.filter((i) => i.idBarang !== id))}
          onBayar={() => setBayarOpen(true)}
        />
      </div>
      <BayarModal open={bayarOpen} onClose={() => setBayarOpen(false)} items={keranjang} onSukses={sukses} />
      <StrukModal open={struk !== null} onClose={() => setStruk(null)} data={struk} />
    </div>
  );
}
