import type { ReactNode } from "react";
import Link from "next/link";
import StronexLogo from "@/components/brand/StronexLogo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import WelcomeIntro from "./WelcomeIntro";

interface AuthShellProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Panel kiri versi pengelola platform. */
  variant?: "pos" | "platform";
  /** Tampilkan intro sambutan singkat saat halaman dibuka. */
  welcome?: boolean;
}

const NILAI_POS = [
  {
    icon: "fa-solid fa-bolt",
    judul: "Kasir cepat & akurat",
    desc: "Transaksi, stok, dan struk berjalan dalam satu alur.",
  },
  {
    icon: "fa-solid fa-chart-line",
    judul: "Laporan langsung terlihat",
    desc: "Pantau penjualan dan laba tanpa menunggu rekap manual.",
  },
  {
    icon: "fa-solid fa-user-shield",
    judul: "Akses sesuai peran",
    desc: "Atur hak kasir, admin, dan pemilik per menu.",
  },
];

const NILAI_PLATFORM = [
  {
    icon: "fa-solid fa-store",
    judul: "Kelola seluruh toko",
    desc: "Pantau status, paket, dan aktivitas setiap tenant.",
  },
  {
    icon: "fa-solid fa-file-invoice-dollar",
    judul: "Verifikasi pembayaran",
    desc: "Tinjau invoice dan rekening dalam satu tempat.",
  },
  {
    icon: "fa-solid fa-clipboard-list",
    judul: "Jejak audit lengkap",
    desc: "Riwayat aktivitas platform tercatat rapi.",
  },
];

/** Kerangka halaman autentikasi STRONEX — selaras tema Positivus beranda. */
export default function AuthShell({
  title,
  subtitle,
  eyebrow,
  children,
  footer,
  variant = "pos",
  welcome = false,
}: AuthShellProps) {
  const nilai = variant === "platform" ? NILAI_PLATFORM : NILAI_POS;
  const isPlatform = variant === "platform";
  const enter = isPlatform ? "auth-slide-left" : "auth-rise";
  return (
    <div className="stronex-mesh relative min-h-screen overflow-x-hidden font-pv">
      {welcome && <WelcomeIntro variant={variant} />}
      {/* Dekorasi latar: organik untuk portal toko, teknis untuk panel pengelola. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {isPlatform ? (
          <>
            <div className="stronex-grid absolute inset-0 opacity-40 dark:opacity-20" />
            <div className="auth-float absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-pv-lime/20 blur-3xl dark:bg-pv-lime/5" />
            <div
              className="auth-float absolute -right-20 -top-20 h-80 w-80 rounded-full bg-accent/10 blur-3xl dark:bg-accent/20"
              style={{ animationDelay: "-4s" }}
            />
          </>
        ) : (
          <>
            <div className="auth-float absolute -left-16 top-24 h-64 w-64 rounded-full bg-pv-lime/30 blur-3xl dark:bg-pv-lime/10" />
            <div
              className="auth-float absolute -right-16 bottom-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl dark:bg-accent/20"
              style={{ animationDelay: "-4.5s" }}
            />
          </>
        )}
      </div>
      <ThemeToggle className="fixed right-5 top-5 z-20" />
      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl lg:grid-cols-[1.05fr_1fr]">
        {/* Panel brand */}
        <aside className="relative hidden flex-col justify-between p-10 lg:flex xl:p-14">
          <div className="auth-rise relative" style={{ animationDelay: "0.05s" }}>
            <StronexLogo href="/" size="lg" />
          </div>

          <div className="relative my-10">
            <span className={`pv-chip text-sm ${enter}`} style={{ animationDelay: "0.15s" }}>
              {variant === "platform" ? "Panel Pengelola" : "Portal Toko"}
            </span>
            <h2
              className={`mt-5 max-w-lg text-balance font-heading text-[2rem] font-medium leading-[1.12] tracking-tight text-ink dark:text-white xl:text-[2.4rem] ${enter}`}
              style={{ animationDelay: "0.22s" }}
            >
              {variant === "platform" ? (
                <>
                  Kendalikan seluruh <span className="pv-highlight whitespace-nowrap">ekosistem toko</span> dari satu panel.
                </>
              ) : (
                <>
                  Kelola bisnis <span className="pv-highlight whitespace-nowrap">lebih rapi</span>, setiap hari.
                </>
              )}
            </h2>
            <ul className="mt-8 space-y-3">
              {nilai.map((n, i) => (
                <li
                  key={n.judul}
                  className={`flex items-start gap-3.5 rounded-3xl border border-pv-ink/10 bg-surface px-4 py-3.5 shadow-soft dark:border-line-dark dark:bg-surface-dark ${enter}`}
                  style={{ animationDelay: `${0.3 + i * 0.09}s` }}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                    <i className={`${n.icon} text-sm`} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink dark:text-slate-100">{n.judul}</p>
                    <p className="mt-0.5 text-sm text-ink-soft dark:text-ink-faint">{n.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div
            className={`relative flex items-center justify-between text-xs text-ink-faint dark:text-ink-soft ${enter}`}
            style={{ animationDelay: "0.58s" }}
          >
            <span>© {new Date().getFullYear()} STRONEX</span>
            <span className="font-semibold tracking-[0.18em]">ROOT SQUAD</span>
          </div>
        </aside>

        {/* Panel formulir */}
        <main className="relative flex flex-col items-center justify-center px-5 py-10 sm:px-8">
          {isPlatform && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 bottom-16 flex items-center justify-center overflow-hidden"
            >
              <div className="auth-spin absolute h-[34rem] w-[34rem] rounded-full border border-dashed border-accent/20 dark:border-pv-lime/10" />
              <div className="auth-spin-reverse absolute h-[30rem] w-[30rem] rounded-full border border-accent/10 dark:border-pv-lime/5" />
            </div>
          )}
          <div className="relative w-full max-w-md">
            <div className="auth-rise mb-6 flex justify-center lg:hidden" style={{ animationDelay: "0.05s" }}>
              <StronexLogo href="/" size="md" />
            </div>
            <div
              className={`auth-card overflow-hidden p-7 sm:p-8 ${
                isPlatform ? "auth-card-platform auth-sweep" : "auth-card-pos"
              }`}
            >
              {eyebrow && (
                <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-pv-ink/10 bg-white/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-ink dark:border-pv-lime/20 dark:bg-white/5 dark:text-pv-lime">
                  <i className="fa-solid fa-lock text-[9px]" aria-hidden="true" />
                  {eyebrow}
                </p>
              )}
              <h1 className="font-heading text-[26px] font-semibold leading-tight tracking-tight text-ink dark:text-white">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-ink-soft dark:text-ink-soft">{subtitle}</p>
              <div className="mt-6">{children}</div>
            </div>
            {footer && (
              <div className="mt-5 text-center text-sm text-ink-soft dark:text-ink-faint">{footer}</div>
            )}
            <p className="mt-10 text-center text-xs text-ink-faint dark:text-ink-soft">
              <Link href="/" className="font-medium hover:text-ink hover:underline dark:hover:text-pv-lime">
                Kembali ke beranda
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
