"use client";

import { useState, type FormEvent } from "react";
import { envPublik } from "@/config/env";

type Mode = "halo" | "demo";

/** Form kontak: menyusun email ke alamat kontak (tanpa backend). */
export default function PvContactForm() {
  const [mode, setMode] = useState<Mode>("halo");
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [pesan, setPesan] = useState("");
  const [status, setStatus] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nama.trim() || !email.trim() || !pesan.trim()) return;

    const subjek = mode === "demo" ? "Permintaan demo STRONEX" : "Pesan dari halaman STRONEX";
    const isi = `Nama: ${nama}\nEmail: ${email}\n\n${pesan}`;
    const tujuan = envPublik.NEXT_PUBLIC_CONTACT_EMAIL;

    window.location.href = `mailto:${tujuan}?subject=${encodeURIComponent(subjek)}&body=${encodeURIComponent(isi)}`;
    setStatus("Aplikasi email dibuka. Terima kasih sudah menghubungi kami.");
  };

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap gap-3" role="group" aria-label="Jenis pesan">
        {(
          [
            { id: "halo", label: "Halo", ikon: "fa-comment-dots" },
            { id: "demo", label: "Minta demo", ikon: "fa-calendar-check" },
          ] as const
        ).map((m) => {
          const aktif = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              aria-pressed={aktif}
              className={`inline-flex items-center gap-2 rounded-full border border-pv-ink px-5 py-2.5 text-[15px] font-medium transition-colors ${
                aktif ? "bg-pv-lime text-pv-ink" : "bg-white text-pv-ink hover:bg-pv-mist"
              }`}
            >
              <i className={`fa-solid ${m.ikon}`} aria-hidden="true" />
              {m.label}
            </button>
          );
        })}
      </div>

      <div>
        <label htmlFor="pv-nama" className="mb-1.5 block text-[15px] font-medium">
          Nama lengkap
        </label>
        <input
          id="pv-nama"
          name="nama"
          autoComplete="name"
          required
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          placeholder="Nama dan nama toko"
          className="pv-field"
        />
      </div>

      <div>
        <label htmlFor="pv-email" className="mb-1.5 block text-[15px] font-medium">
          Email
        </label>
        <input
          id="pv-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@toko.com"
          className="pv-field"
        />
      </div>

      <div>
        <label htmlFor="pv-pesan" className="mb-1.5 block text-[15px] font-medium">
          Pesan
        </label>
        <textarea
          id="pv-pesan"
          name="pesan"
          required
          rows={4}
          value={pesan}
          onChange={(e) => setPesan(e.target.value)}
          placeholder="Ceritakan kebutuhan toko Anda"
          className="pv-field resize-none"
        />
      </div>

      <button
        type="submit"
        className="mt-1 w-full rounded-[14px] bg-pv-ink px-6 py-4 text-[17px] font-medium text-white transition-transform hover:-translate-y-0.5"
      >
        Kirim pesan
      </button>

      <p className="min-h-[1.25rem] text-sm text-pv-ink/70" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
