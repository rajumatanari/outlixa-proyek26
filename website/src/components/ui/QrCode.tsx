"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

interface QrCodeProps {
  /** Teks/data yang di-encode (mis. kode laporan + rentang tanggal). */
  value: string;
  size?: number;
  className?: string;
  ariaLabel?: string;
}

/** QR code reusable (library qrcode) — untuk tanda verifikasi Laporan Penjualan & Pembelian. */
export default function QrCode({
  value,
  size = 96,
  className = "",
  ariaLabel = "QR Code verifikasi",
}: QrCodeProps) {
  const [src, setSrc] = useState<string>("");

  useEffect(() => {
    let batal = false;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((url) => {
        if (!batal) setSrc(url);
      })
      .catch(() => setSrc(""));
    return () => {
      batal = true;
    };
  }, [value, size]);

  if (!src) return <span aria-hidden="true" style={{ width: size, height: size }} className={className} />;

  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={src}
      alt={`${ariaLabel}: ${value}`}
      width={size}
      height={size}
      className={`print-area-qr rounded-lg ${className}`}
    />
  );
}
