"use client";

import { useRef, useState } from "react";
import Compressor from "compressorjs";

export interface ImagePilihan {
  file: File;
  label: string;
  ukuran: number;
  dikompres: boolean;
}

interface ImageUploadProps {
  /** File final yang dipilih user (asli atau hasil kompres). */
  value: File | null;
  onChange: (file: File | null) => void;
  previewUrl?: string;
  quality?: number;
  maxWidth?: number;
  accept?: string;
  ariaLabel?: string;
}

function fmtBytes(b: number): string {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Upload gambar reusable + CompressorJS (plan.md §4):
 * - Tampilkan dropdown pilihan versi: ukuran ASLI vs hasil KOMPRES.
 * - Jika hasil kompres lebih besar (penghematan minus) → opsi kompres
 *   tidak ditawarkan, pakai file asli tanpa kompresi.
 */
export default function ImageUpload({
  value,
  onChange,
  previewUrl,
  quality = 0.7,
  maxWidth = 1200,
  accept = "image/*",
  ariaLabel = "Upload gambar",
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pilihan, setPilihan] = useState<ImagePilihan[]>([]);
  const [terpilihIdx, setTerpilihIdx] = useState(0);
  const [preview, setPreview] = useState<string | null>(previewUrl ?? null);
  const [kompres, setKompres] = useState(false);

  function prosesFile(file: File) {
    setKompres(true);
    new Compressor(file, {
      quality,
      maxWidth,
      convertSize: Infinity,
      success(result: Blob & { name?: string }) {
        const hasil = new File([result], result.name ?? file.name, {
          type: result.type,
        });
        const asli: ImagePilihan = {
          file,
          label: "Asli",
          ukuran: file.size,
          dikompres: false,
        };
        const daftar: ImagePilihan[] = [asli];

        // Guard minus: hanya tawarkan versi kompres jika benar-benar lebih kecil
        if (hasil.size < file.size) {
          const hemat = Math.round((1 - hasil.size / file.size) * 100);
          daftar.push({
            file: hasil,
            label: `Kompres (hemat ${hemat}%)`,
            ukuran: hasil.size,
            dikompres: true,
          });
        }

        setPilihan(daftar);
        setTerpilihIdx(daftar.length > 1 ? 1 : 0);
        onChange(daftar[daftar.length > 1 ? 1 : 0].file);

        const url = URL.createObjectURL(daftar[daftar.length > 1 ? 1 : 0].file);
        setPreview(url);
        setKompres(false);
      },
      error() {
        // Gagal kompres → fallback file asli
        setPilihan([
          { file, label: "Asli", ukuran: file.size, dikompres: false },
        ]);
        setTerpilihIdx(0);
        onChange(file);
        setPreview(URL.createObjectURL(file));
        setKompres(false);
      },
    });
  }

  function gantiVersi(idx: number) {
    setTerpilihIdx(idx);
    onChange(pilihan[idx].file);
    setPreview(URL.createObjectURL(pilihan[idx].file));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-label={ariaLabel}
          className="flex h-24 w-24 shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-slate-300 bg-white/50 text-slate-400 transition hover:border-primary hover:text-primary dark:border-white/15 dark:bg-white/5 dark:text-slate-500 dark:hover:border-primary dark:hover:text-primary"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Pratinjau gambar terpilih"
              className="h-full w-full rounded-xl object-cover"
            />
          ) : (
            <>
              <i className="fa-solid fa-cloud-arrow-up text-xl" aria-hidden="true" />
              <span className="text-[10px] font-medium">Pilih Gambar</span>
            </>
          )}
        </button>

        <div className="flex-1 space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) prosesFile(f);
            }}
          />

          {value && (
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              <i className="fa-solid fa-file-image mr-1.5" aria-hidden="true" />
              {value.name} — {fmtBytes(value.size)}
              {kompres && (
                <span className="ml-2 animate-pulse text-primary">
                  <i className="fa-solid fa-spinner fa-spin mr-1" aria-hidden="true" />
                  mengompres…
                </span>
              )}
            </p>
          )}

          {/* Dropdown pilihan ukuran asli vs kompres */}
          {pilihan.length > 1 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                Pilih versi gambar
              </label>
              <div className="relative">
                <select
                  value={terpilihIdx}
                  onChange={(e) => gantiVersi(Number(e.target.value))}
                  className="w-full cursor-pointer appearance-none rounded-xl border border-slate-300/70 bg-white/70 px-4 py-2.5 pr-10 text-sm text-slate-800 backdrop-blur-xl transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
                  aria-label="Pilih versi gambar asli atau hasil kompresi"
                >
                  {pilihan.map((p, i) => (
                    <option key={i} value={i}>
                      {p.label} — {fmtBytes(p.ukuran)}
                      {!p.dikompres ? " (tanpa kompresi)" : ""}
                    </option>
                  ))}
                </select>
                <i
                  className="fa-solid fa-chevron-down pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                  aria-hidden="true"
                />
              </div>
            </div>
          )}

          {value && (
            <button
              type="button"
              onClick={() => {
                onChange(null);
                setPilihan([]);
                setPreview(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="cursor-pointer text-xs font-medium text-destructive hover:underline"
            >
              <i className="fa-solid fa-trash-can mr-1" aria-hidden="true" />
              Hapus gambar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
