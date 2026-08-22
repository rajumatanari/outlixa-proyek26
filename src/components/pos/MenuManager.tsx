"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Sortable from "sortablejs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import GlassModal from "@/components/ui/GlassModal";
import { TextInput, SelectInput } from "@/components/ui/form/Inputs";
import { SkeletonTable, EmptyState } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";

interface MenuRow {
  id: number;
  kode: string;
  label: string;
  ikon: string;
  url: string | null;
  parentId: number | null;
  urutan: number;
  aktif: boolean;
}

const editSchema = z.object({
  label: z.string().trim().min(1, "Label wajib diisi").max(100),
  ikon: z.string().trim().min(1, "Ikon wajib diisi").max(60),
  url: z.string().trim().max(120).or(z.literal("")),
  parentId: z.string(),
  aktif: z.boolean(),
});
type EditInput = z.infer<typeof editSchema>;

export default function MenuManager({ bolehUbah }: { bolehUbah: boolean }) {
  const [items, setItems] = useState<MenuRow[] | null>(null);
  const [editTarget, setEditTarget] = useState<MenuRow | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const sortableRef = useRef<Sortable | null>(null);
  const itemsRef = useRef<MenuRow[]>([]);

  const muat = useCallback(async () => {
    try {
      const res = await fetch("/api/menu");
      const json = await res.json();
      if (!json.ok) {
        toastError("Gagal memuat menu");
        return;
      }
      setItems(json.data);
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  itemsRef.current = items ?? [];

  // SortableJS drag & drop
  useEffect(() => {
    if (!items || !listRef.current || !bolehUbah) return;
    sortableRef.current?.destroy();
    sortableRef.current = Sortable.create(listRef.current, {
      animation: 150,
      handle: ".drag-handle",
      ghostClass: "opacity-30",
      onEnd: async () => {
        // Baca urutan DOM terbaru
        const domIds = Array.from(
          listRef.current?.querySelectorAll("[data-menu-id]") ?? [],
        ).map((el) => Number((el as HTMLElement).dataset.menuId));
        const baru = domIds.map((id, idx) => {
          const it = itemsRef.current.find((x) => x.id === id);
          return { id, urutan: idx, parentId: it?.parentId ?? null };
        });
        try {
          const res = await fetch("/api/menu/urutan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: baru }),
          });
          if (!res.ok) throw new Error();
          toastSuccess("Urutan menu tersimpan");
          void muat();
        } catch {
          toastError("Gagal menyimpan urutan");
          void muat();
        }
      },
    });
    return () => {
      sortableRef.current?.destroy();
      sortableRef.current = null;
    };
  }, [items, bolehUbah, muat]);

  const form = useForm<EditInput>({
    resolver: zodResolver(editSchema),
    defaultValues: { label: "", ikon: "", url: "", parentId: "", aktif: true },
  });

  function bukaEdit(m: MenuRow) {
    setEditTarget(m);
    form.reset({
      label: m.label,
      ikon: m.ikon,
      url: m.url ?? "",
      parentId: m.parentId ? String(m.parentId) : "",
      aktif: m.aktif,
    });
  }

  async function simpanEdit(v: EditInput) {
    if (!editTarget) return;
    try {
      const res = await fetch("/api/menu", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editTarget.id,
          label: v.label,
          ikon: v.ikon,
          url: v.url === "" ? null : v.url,
          parentId: v.parentId === "" ? null : Number(v.parentId),
          aktif: v.aktif,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toastError(json.pesan ?? "Gagal menyimpan");
        return;
      }
      toastSuccess("Menu diperbarui");
      setEditTarget(null);
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }

  if (items === null) return <SkeletonTable rows={8} cols={3} />;
  if (items.length === 0) {
    return (
      <EmptyState
        icon="fa-solid fa-list-check"
        title="Belum ada menu"
        description="Jalankan npm run db:seed untuk mengisi struktur menu."
      />
    );
  }

  const indukOptions = [
    { value: "", label: "— Tanpa induk (menu utama) —" },
    ...items
      .filter((i) => i.parentId === null && i.url === null && i.id !== editTarget?.id)
      .map((i) => ({ value: String(i.id), label: i.label })),
  ];

  const ikonWatch = form.watch("ikon");

  return (
    <>
      {!bolehUbah && (
        <div className="mb-4 rounded-xl border border-amber-300/50 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300" role="note">
          <i className="fa-solid fa-lock mr-2" aria-hidden="true" />
          Kamu hanya bisa melihat — tidak punya izin <b>Ubah</b> pada menu.
        </div>
      )}

      <div className="rounded-2xl border border-white/20 bg-white/60 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
        <ul ref={listRef} className="divide-y divide-black/5 dark:divide-white/5">
          {items.map((m) => {
            const induk = m.parentId ? items.find((x) => x.id === m.parentId) : null;
            return (
              <li
                key={m.id}
                data-menu-id={m.id}
                className={`flex items-center gap-3 px-4 py-3 ${induk ? "pl-12" : ""}`}
              >
                {bolehUbah && (
                  <button
                    type="button"
                    aria-label={`Geser urutan ${m.label}`}
                    className="drag-handle cursor-grab rounded-lg p-2 text-slate-400 transition hover:bg-black/5 hover:text-slate-600 active:cursor-grabbing dark:hover:bg-white/10 dark:hover:text-slate-200"
                  >
                    <i className="fa-solid fa-grip-vertical" aria-hidden="true" />
                  </button>
                )}
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <i className={m.ikon} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{m.label}</span>
                  <span className="block truncate font-data text-[11px] text-slate-400 dark:text-slate-500">
                    {m.kode}
                    {m.url ? ` · ${m.url}` : " · submenu/induk"}
                    {induk ? ` · dalam "${induk.label}"` : ""}
                    {!m.aktif ? " · nonaktif" : ""}
                  </span>
                </span>
                {bolehUbah && (
                  <button
                    type="button"
                    onClick={() => bukaEdit(m)}
                    className="cursor-pointer rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
                  >
                    <i className="fa-solid fa-pen mr-1.5" aria-hidden="true" />
                    Ubah
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
        <i className="fa-solid fa-circle-info mr-1.5" aria-hidden="true" />
        Tarik ikon ⠿ untuk menyusun ulang. Menu &amp; submenu berasal dari database —
        halaman ini hanya menyediakan <b>Ubah</b> dan <b>Sortir</b>.
      </p>

      {/* Modal Ubah */}
      <GlassModal open={editTarget !== null} onClose={() => setEditTarget(null)} title={`Ubah Menu: ${editTarget?.label ?? ""}`} size="sm">
        <form onSubmit={form.handleSubmit(simpanEdit)} className="space-y-4" noValidate>
          <TextInput
            id="label"
            label="Label"
            error={form.formState.errors.label?.message}
            {...form.register("label")}
          />
          <div className="flex items-end gap-3">
            <TextInput
              id="ikon"
              label="Ikon (class FontAwesome)"
              placeholder="fa-solid fa-house"
              error={form.formState.errors.ikon?.message}
              {...form.register("ikon")}
            />
            <span className="mb-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg text-primary">
              <i className={ikonWatch || "fa-solid fa-circle"} aria-hidden="true" />
            </span>
          </div>
          <TextInput
            id="url"
            label="URL (kosongkan untuk induk submenu)"
            placeholder="/pos/barang"
            error={form.formState.errors.url?.message}
            {...form.register("url")}
          />
          <SelectInput
            id="parentId"
            label="Induk"
            options={indukOptions}
            error={form.formState.errors.parentId?.message}
            {...form.register("parentId")}
          />
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
            <input type="checkbox" className="h-[18px] w-[18px] accent-primary" {...form.register("aktif")} />
            Menu aktif (tampil di sidebar)
          </label>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditTarget(null)}
              className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-black/5 dark:hover:bg-white/10"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="cursor-pointer rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-60"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </GlassModal>
    </>
  );
}
