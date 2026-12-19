"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const LANGKAH = [
  {
    nomor: "01",
    judul: "Daftar & siapkan toko",
    isi: "Buat akun, isi identitas toko, lalu pilih paket. Trial 14 hari langsung aktif tanpa kartu kredit.",
  },
  {
    nomor: "02",
    judul: "Masukkan produk",
    isi: "Tambahkan barang, kategori, satuan, dan harga. Susun harga jual dari harga modal agar margin tetap terjaga.",
  },
  {
    nomor: "03",
    judul: "Mulai transaksi",
    isi: "Buka kasir, cari produk, terapkan diskon, pilih metode pembayaran, lalu cetak struk.",
  },
  {
    nomor: "04",
    judul: "Pantau stok & laporan",
    isi: "Stok berkurang otomatis setiap penjualan. Laporan penjualan, pembelian, dan laba rugi siap dibaca.",
  },
  {
    nomor: "05",
    judul: "Atur pengguna & hak akses",
    isi: "Tentukan menu yang boleh dibuka kasir, admin, dan pemilik. Setiap peran melihat layar yang relevan.",
  },
  {
    nomor: "06",
    judul: "Kelola langganan",
    isi: "Pantau tagihan, paket, dan status langganan dari halaman billing tanpa keluar dari dashboard.",
  },
];

const easeOut = [0.22, 1, 0.36, 1] as const;

/** Accordion langkah kerja dengan motion height + state lime. */
export default function PvAccordion() {
  const [aktif, setAktif] = useState(0);
  const reduce = useReducedMotion();

  return (
    <div className="space-y-4">
      {LANGKAH.map((langkah, index) => {
        const terbuka = aktif === index;
        return (
          <motion.div
            key={langkah.nomor}
            data-pv-reveal=""
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: index * 0.05, ease: easeOut }}
            className={`overflow-hidden rounded-[45px] border border-pv-ink shadow-pv transition-colors duration-300 ${
              terbuka ? "bg-pv-lime" : "bg-pv-mist"
            }`}
          >
            <button
              type="button"
              onClick={() => setAktif(terbuka ? -1 : index)}
              aria-expanded={terbuka}
              aria-controls={`pv-langkah-${langkah.nomor}`}
              className="flex w-full cursor-pointer items-center justify-between gap-5 px-6 py-6 text-left sm:px-10 sm:py-8"
            >
              <span className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="text-[28px] font-medium leading-none sm:text-[36px]">{langkah.nomor}</span>
                <span className="text-[20px] font-medium leading-tight sm:text-[26px]">{langkah.judul}</span>
              </span>
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-pv-ink transition-transform duration-300 sm:h-12 sm:w-12 ${
                  terbuka ? "rotate-45" : ""
                }`}
                aria-hidden="true"
              >
                <i className="fa-solid fa-plus text-sm" />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {terbuka && (
                <motion.div
                  id={`pv-langkah-${langkah.nomor}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.32, ease: easeOut }}
                  className="overflow-hidden"
                >
                  <p className="border-t border-pv-ink/30 px-6 pb-7 pt-5 text-[16px] leading-relaxed text-pv-ink/85 sm:px-10 sm:text-[18px]">
                    {langkah.isi}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
