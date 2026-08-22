"use client";

import { useCallback, useEffect, useState } from "react";
import moment from "moment-timezone";
import BayarModal from "./BayarModal";
import KasirGrid from "./KasirGrid";
import KeranjangPOS from "./KeranjangPOS";
import StrukModal, { type DataStruk } from "./StrukModal";
import { toastError } from "@/components/ui/swal";
import type { BarangKasir, KeranjangItem } from "@/lib/types/transaksi";

interface KasirPOSProps {
  namaToko: string;
  kasir: string;
}

/** Orkestrator kasir: grid barang + keranjang + bayar + struk. */
export default function KasirPOS({ namaToko, kasir }: KasirPOSProps) {
  const [barang, setBarang] = useState<BarangKasir[] | null>(null);
  const [keranjang, setKeranjang] = useState<KeranjangItem[]>([]);
  const [bayarOpen, setBayarOpen] = useState(false);
  const [struk, setStruk] = useState<DataStruk | null>(null);

  const muat = useCallback(async () => {
    try {
      const res = await fetch("/api/kasir/barang");
      const json = await res.json();
      if (json.ok) setBarang(json.data);
    } catch {
      toastError("Gagal memuat daftar barang");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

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
          disc: 0,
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

  async function sukses(hasil: { kode: string; subTotal: number; kembalian: number }) {
    setBayarOpen(false);
    const items = keranjang.map((i) => ({
      nama: i.nama,
      qty: i.qty,
      harga: i.harga,
      disc: i.disc,
      total: i.harga * i.qty * (1 - i.disc / 100),
    }));
    // Ambil nilai bayar terakhir dari modal — cukup hitung: kembalian+total utk tunai
    const total = hasil.subTotal;
    const bayar = total + hasil.kembalian;
    setStruk({
      kode: hasil.kode,
      tanggal: moment.tz("Asia/Jakarta").format("DD/MM/YYYY HH:mm"),
      kasir,
      items,
      total,
      bayar,
      kembalian: hasil.kembalian,
      metode: "TUNAI",
      namaToko,
    });
    setKeranjang([]);
    void muat(); // refresh stok
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <KasirGrid barang={barang} onPilih={tambah} />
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
