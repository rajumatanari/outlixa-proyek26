"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toastError, toastSuccess, confirmAksi } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";

const OPSI = [
  { status: "AKTIF", label: "Aktifkan Toko", ikon: "fa-solid fa-check" },
  { status: "TRIAL", label: "Jadikan Uji Coba", ikon: "fa-solid fa-hourglass-half" },
  { status: "SUSPENDED", label: "Tangguhkan (Suspend)", ikon: "fa-solid fa-ban" },
] as const;

/** Tombol ubah status toko di halaman detail (PATCH /api/platform/toko). */
export default function TokoStatusActions({ id, status }: { id: number; status: string }) {
  const router = useRouter();
  const mut = useMutation({
    mutationFn: async (baru: string) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/platform/toko",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status: baru }),
        },
        "Gagal",
      ),
    onSuccess: (_d, baru) => {
      toastSuccess(`Status toko sekarang ${baru}`);
      router.refresh();
    },
    onError: (e) => toastError(e.message),
  });

  return (
    <div className="flex flex-wrap gap-2">
      {OPSI.map((o) => (
        <button
          key={o.status}
          type="button"
          disabled={o.status === status || mut.isPending}
          onClick={async () => {
            if (await confirmAksi(`Ubah status toko menjadi ${o.status}?`, undefined, "Ya, Ubah")) {
              mut.mutate(o.status);
            }
          }}
          className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold transition ${
            o.status === status
              ? "cursor-default border border-black/10 bg-black/5 opacity-60 dark:border-white/10 dark:bg-white/10"
              : "border border-primary/40 text-primary hover:bg-primary/10"
          }`}
        >
          <i className={`${o.ikon} mr-1.5`} aria-hidden="true" />
          {o.label}
        </button>
      ))}
    </div>
  );
}
