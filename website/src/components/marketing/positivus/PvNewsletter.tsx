"use client";

import { useState, type FormEvent } from "react";
import { envPublik } from "@/config/env";

/** Form langganan ringan di footer (menyusun email konfirmasi). */
export default function PvNewsletter() {
  const [email, setEmail] = useState("");
  const [terkirim, setTerkirim] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;

    const subjek = "Langganan info STRONEX";
    const isi = `Mohon daftarkan email berikut untuk menerima info produk STRONEX:\n\n${email}`;
    window.location.href = `mailto:${envPublik.NEXT_PUBLIC_CONTACT_EMAIL}?subject=${encodeURIComponent(
      subjek
    )}&body=${encodeURIComponent(isi)}`;

    setTerkirim(true);
    setEmail("");
  };

  return (
    <div className="rounded-[14px] bg-pv-ink-soft p-6 sm:p-8">
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="pv-newsletter">
          Alamat email
        </label>
        <input
          id="pv-newsletter"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-[14px] border border-white/30 bg-transparent px-5 py-3.5 text-base text-white placeholder:text-white/60 focus:border-pv-lime focus:outline-none"
        />
        <button
          type="submit"
          className="shrink-0 rounded-[14px] bg-pv-lime px-7 py-3.5 text-base font-medium text-pv-ink transition-transform hover:-translate-y-0.5"
        >
          Berlangganan
        </button>
      </form>
      <p className="mt-3 text-sm text-white/60" aria-live="polite">
        {terkirim
          ? "Aplikasi email dibuka untuk konfirmasi langganan."
          : "Info produk dan tips operasional toko, tanpa spam."}
      </p>
    </div>
  );
}
