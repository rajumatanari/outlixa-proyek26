"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { TextInput } from "@/components/ui/form/Inputs";
import type { SupplierRow } from "@/lib/types/master";

interface SupplierDetailModalProps {
  open: boolean;
  onClose: () => void;
  supplier: SupplierRow;
}

/** Modal detail supplier: menampilkan data lengkap + QR code berbasis kd_suplier
 * agar bisa dibaca barcode scanner saat transaksi pembelian. */
export default function SupplierDetailModal({
  open,
  onClose,
  supplier,
}: SupplierDetailModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    QRCode.toDataURL(supplier.kdSuplier, { margin: 2, width: 200 })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, supplier.kdSuplier]);

  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title={`Detail Supplier — ${supplier.kdSuplier}`}
      size="sm"
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft dark:text-ink-faint uppercase tracking-wider">
              Kode Supplier
            </label>
            <p className="font-data font-semibold text-ink dark:text-white">
              {supplier.kdSuplier}
            </p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-soft dark:text-ink-faint uppercase tracking-wider">
              Nama Supplier
            </label>
            <p className="font-medium text-ink dark:text-white">
              {supplier.namaSuplier}
            </p>
          </div>
        </div>
        <TextInput
          id="alamatSuplier"
          label="Alamat"
          value={supplier.alamatSuplier ?? ""}
          disabled
        />
        <TextInput
          id="noTelpHp"
          label="Telepon / WA"
          value={supplier.noTelpHp ?? ""}
          disabled
        />
        <div className="rounded-lg border border-line bg-surface p-3 dark:border-line-dark dark:bg-surface-dark">
          <label className="mb-2 block text-xs font-semibold text-ink-soft dark:text-ink-faint uppercase tracking-wider">
            QR Code (kode supplier)
          </label>
          <div className="flex items-center justify-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR code supplier"
                className="rounded-lg border border-line/50 p-1 bg-white dark:border-line-dark dark:bg-white/5"
              />
            ) : (
              <div className="h-24 w-24 rounded-lg border border-dashed border-line/50 flex items-center justify-center text-xs text-ink-faint dark:border-line-dark dark:text-slate-500">
                Memuat…
              </div>
            )}
          </div>
          <p className="mt-2 text-xs text-ink-soft dark:text-ink-faint">
            Scan kode ini dengan barcode scanner untuk memanggil supplier
            <b>{supplier.namaSuplier}</b> pada transaksi pembelian.
          </p>
        </div>
        <div className="flex justify-end pt-1">
          <GlassButton varian="ghost" type="button" onClick={onClose}>
            Tutup
          </GlassButton>
        </div>
      </div>
    </GlassModal>
  );
}
