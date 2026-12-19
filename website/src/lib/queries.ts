"use client";

import { useQuery, type QueryKey, type UseQueryResult } from "@tanstack/react-query";
import { toastError } from "@/components/ui/swal";

export interface ApiSukses<T> {
  ok: boolean;
  data: T;
  pesan?: string;
}

/** GET/POST JSON. Throw Error berisi pesan server jika gagal. */
export async function ambilJson<T>(
  url: string,
  init?: RequestInit,
  pesanDefault = "Gagal memuat data",
): Promise<T> {
  const res = await fetch(url, init);
  let json: T & { ok?: boolean; pesan?: string };
  try {
    json = (await res.json()) as T & { ok?: boolean; pesan?: string };
  } catch {
    throw new Error("Respons server tidak valid");
  }
  if (!res.ok || json.ok === false) {
    throw new Error(json.pesan ?? pesanDefault);
  }
  return json;
}

export interface OpsiList<TRaw, T> {
  /** false → query tidak dijalankan (mis. butuh id tertentu). */
  enabled?: boolean;
  /** Ubah bentuk row API sebelum dipakai komponen. */
  peta?: (rows: TRaw[]) => T[];
}

/**
 * LIST via TanStack Query. Query key bebas — pakai nama modul, mis. ["barang"].
 * Gagal muat → toast + throw (tabel tetap di state loading seperti sebelumnya).
 */
export function useApiList<TRaw, T = TRaw>(
  queryKey: QueryKey,
  url: string,
  opsi?: OpsiList<TRaw, T>,
): UseQueryResult<T[]> {
  return useQuery<T[]>({
    queryKey,
    enabled: opsi?.enabled ?? true,
    queryFn: async () => {
      try {
        const json = await ambilJson<ApiSukses<TRaw[]>>(url);
        return opsi?.peta ? opsi.peta(json.data) : (json.data as unknown as T[]);
      } catch (e) {
        toastError(e instanceof Error ? e.message : "Gagal memuat data");
        throw e;
      }
    },
  });
}
