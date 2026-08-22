"use client";

import { useCallback, useEffect, useState } from "react";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import { SkeletonTable, EmptyState } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";
import { buatKolomBarang } from "./BarangColumns";
import BarangFormModal, { type BarangFormInput } from "./BarangFormModal";
import type { BarangRow, IzinFlags, OpsiSelect } from "@/lib/types/master";

/** Orkestrator modul Barang — fetch data + aksi hapus (plan.md §12). */
export default function BarangManager({ bolehSimpan, bolehUbah, bolehHapus }: IzinFlags) {
  const [data, setData] = useState<BarangRow[] | null>(null);
  const [satuanOpsi, setSatuanOpsi] = useState<OpsiSelect[]>([]);
  const [kategoriOpsi, setKategoriOpsi] = useState<OpsiSelect[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BarangRow | null>(null);

  const muat = useCallback(async () => {
    try {
      const [resB, resS, resK] = await Promise.all([
        fetch("/api/barang"),
        fetch("/api/satuan"),
        fetch("/api/kategori"),
      ]);
      const jsonB = await resB.json();
      if (!jsonB.ok) {
        toastError("Gagal memuat barang");
        return;
      }
      setData(jsonB.data);
      const jsonS = await resS.json();
      if (jsonS.ok) {
        setSatuanOpsi(
          jsonS.data.map((s: { kdSatuan: number; namaSatuan: string }) => ({
            value: String(s.kdSatuan),
            label: s.namaSatuan,
          })),
        );
      }
      const jsonK = await resK.json();
      if (jsonK.ok) {
        setKategoriOpsi([
          { value: "", label: "— Tanpa kategori —" },
          ...jsonK.data.map((k: { kdKategoriBarang: number; kategoriBarang: string }) => ({
            value: String(k.kdKategoriBarang),
            label: k.kategoriBarang,
          })),
        ]);
      }
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  function bukaTambah() {
    setEditTarget(null);
    setModalOpen(true);
  }

  async function simpan(v: BarangFormInput, foto: File | null) {
    try {
      const fd = new FormData();
      fd.set("namaBarang", v.namaBarang);
      fd.set("deskripsiBarang", v.deskripsiBarang ?? "");
      fd.set("kdSatuan", v.kdSatuan);
      fd.set("kdKategoriBarang", v.kdKategoriBarang ?? "");
      if (editTarget) {
        fd.set("id", String(editTarget.id));
        fd.set("kdBarang", editTarget.kdBarang);
      } else {
        fd.set("stokAwal", String(v.stokAwal ?? 0));
      }
      if (foto) fd.set("foto", foto);

      const res = await fetch("/api/barang", {
        method: editTarget ? "PATCH" : "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toastError(json.pesan ?? "Gagal menyimpan");
        return;
      }
      toastSuccess(editTarget ? "Barang diperbarui" : "Barang ditambahkan");
      setModalOpen(false);
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }

  async function hapus(b: BarangRow) {
    if (!(await confirmHapus(`Hapus "${b.namaBarang}"?`, "Tindakan ini tidak bisa dibatalkan.")))
      return;
    try {
      const res = await fetch(`/api/barang?id=${b.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toastError(json.pesan ?? "Gagal menghapus");
        return;
      }
      toastSuccess("Terhapus");
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }

  const kolom = buatKolomBarang({
    bolehUbah,
    bolehHapus,
    onEdit: (b) => {
      setEditTarget(b);
      setModalOpen(true);
    },
    onDelete: hapus,
  });

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="hidden text-sm text-slate-500 sm:block dark:text-slate-400">
          {data ? `${data.length} barang terdaftar` : ""}
        </p>
        {bolehSimpan && (
          <GlassButton ikon="fa-solid fa-plus" onClick={bukaTambah} className="ml-auto">
            Tambah Barang
          </GlassButton>
        )}
      </div>

      {data === null ? (
        <SkeletonTable rows={6} cols={6} />
      ) : (
        <DataTable
          columns={kolom}
          data={data}
          pageSize={12}
          emptyTitle="Data belum ada"
          emptyDescription="Belum ada barang. Tambahkan barang pertama untuk mulai berjualan."
          emptyAction={
            bolehSimpan ? (
              <GlassButton ikon="fa-solid fa-plus" onClick={bukaTambah}>
                Tambah Sekarang
              </GlassButton>
            ) : undefined
          }
        />
      )}

      <BarangFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editTarget={editTarget}
        satuanOpsi={satuanOpsi}
        kategoriOpsi={kategoriOpsi}
        onSimpan={simpan}
      />
    </>
  );
}
