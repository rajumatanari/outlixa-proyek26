import Swal from "sweetalert2";

const GLASS = {
  background: "#FFFFFF",
  backdrop: "rgba(25,26,35,0.55)",
  color: "#191A23",
};

/** Konfirmasi aksi destruktif (wajib untuk hapus — plan.md DoD #2). */
export async function confirmHapus(title = "Yakin hapus data ini?", text?: string): Promise<boolean> {
  const res = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Ya, Hapus",
    cancelButtonText: "Batal",
    confirmButtonColor: "#C2410C",
    cancelButtonColor: "#8C8C91",
    ...GLASS,
    customClass: { popup: "rounded-[20px]" },
  });
  return res.isConfirmed;
}

export async function confirmAksi(
  title: string,
  text?: string,
  confirmText = "Ya, Lanjutkan"
): Promise<boolean> {
  const res = await Swal.fire({
    title,
    text,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: "Batal",
    confirmButtonColor: "#191A23",
    cancelButtonColor: "#8C8C91",
    ...GLASS,
    customClass: { popup: "rounded-[20px]" },
  });
  return res.isConfirmed;
}

export function toastSuccess(title: string) {
  void Swal.fire({
    toast: true,
    position: "top-end",
    timer: 2600,
    timerProgressBar: true,
    showConfirmButton: false,
    icon: "success",
    title,
  });
}

export function toastError(title: string) {
  void Swal.fire({
    toast: true,
    position: "top-end",
    timer: 3200,
    timerProgressBar: true,
    showConfirmButton: false,
    icon: "error",
    title,
  });
}

export function alertInfo(title: string, text?: string) {
  void Swal.fire({
    title,
    text,
    icon: "info",
    confirmButtonColor: "#191A23",
    ...GLASS,
    customClass: { popup: "rounded-[20px]" },
  });
}
