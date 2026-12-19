import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { PvHeroArt } from "@/components/marketing/positivus/PvIllustrations";
import AuthCarousel from "./AuthCarousel";
import WelcomeIntro from "./WelcomeIntro";

interface LoginShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  actionHref?: string;
  actionLabel?: string;
  welcomeVariant?: "pos" | "register";
  carousel?: boolean;
}

/**
 * Halaman auth bergaya SaaS premium: latar hijau-putih menyatu,
 * slider promosi di kiri, dan kartu login mengambang di kanan.
 */
export default function LoginShell({
  title,
  subtitle,
  children,
  footer,
  actionHref = "/register",
  actionLabel = "Daftar",
  welcomeVariant = "pos",
  carousel = false,
}: LoginShellProps) {
  return (
    <div className="stronex-mesh login-shell relative min-h-screen overflow-x-hidden font-pv">
      <WelcomeIntro variant={welcomeVariant} />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="auth-float absolute -left-24 top-16 h-72 w-72 rounded-full bg-pv-lime/40 blur-3xl dark:bg-pv-lime/10" />
        <div
          className="auth-float absolute -right-28 bottom-0 h-96 w-96 rounded-full bg-[#9ee06a]/25 blur-3xl dark:bg-[#3f7d0e]/20"
          style={{ animationDelay: "-4.5s" }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <header className="mx-auto flex w-full max-w-[1220px] items-center justify-between gap-3 px-5 pt-5 sm:px-8 lg:px-10 lg:pt-4">
          <Link href="/" className="inline-flex shrink-0 items-center" aria-label="STRONEX — beranda">
            <Image
              src="/assets/logo/stronex-horizontal.png"
              alt="STRONEX"
              width={600}
              height={200}
              className="h-12 w-auto object-contain sm:h-16"
            />
          </Link>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href={actionHref}
              className="inline-flex h-10 items-center justify-center rounded-full bg-pv-ink px-5 text-xs font-semibold text-white transition-all duration-200 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pv-lime focus-visible:ring-offset-2 dark:bg-pv-lime dark:text-pv-ink dark:hover:bg-pv-lime-dark"
            >
              {actionLabel}
            </Link>
          </div>
        </header>

        <div className="mx-auto grid w-full max-w-[1220px] flex-1 items-center gap-10 px-5 pb-8 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,430px)] lg:gap-12 lg:px-10 lg:pb-4 lg:pt-4 xl:gap-16">
          <aside className="order-2 flex flex-col lg:order-1">
            {carousel ? (
              <AuthCarousel />
            ) : (
              <>
                <div className="flex flex-1 items-center justify-center py-4 sm:py-6 lg:py-1">
                  <div className="w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[440px]">
                    <PvHeroArt />
                  </div>
                </div>

                <div className="max-w-md">
                  <h2 className="font-heading text-[1.6rem] font-semibold leading-[1.1] tracking-tight text-ink dark:text-white sm:text-[2.15rem] sm:leading-[1.08] xl:text-[2.5rem]">
                    Kelola bisnis <span className="pv-highlight whitespace-nowrap">lebih rapi</span>, setiap hari.
                  </h2>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft dark:text-slate-400">
                    Kasir, stok, dan laporan bergerak dalam satu alur — tanpa rekap manual.
                  </p>
                  <div aria-hidden="true" className="mt-5 flex items-center gap-2">
                    <span className="h-1.5 w-6 rounded-full bg-pv-ink dark:bg-pv-lime" />
                    <span className="h-1.5 w-1.5 rounded-full bg-pv-ink/20 dark:bg-white/20" />
                    <span className="h-1.5 w-1.5 rounded-full bg-pv-ink/20 dark:bg-white/20" />
                  </div>
                </div>
              </>
            )}
          </aside>

          <main className="order-1 w-full lg:order-2">
            <div className="login-float-card auth-rise mx-auto w-full max-w-[430px] p-6 sm:p-8">
              <h1 className="login-title font-heading text-[1.7rem] font-semibold leading-[1.15] tracking-tight text-ink dark:text-white sm:text-[1.9rem]">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft dark:text-slate-300">{subtitle}</p>
              <div className="login-form mt-7">{children}</div>
            </div>
            {footer && (
              <div className="mx-auto mt-5 max-w-[430px] text-center text-xs text-ink-soft dark:text-slate-400 lg:mt-4">
                {footer}
              </div>
            )}
          </main>
        </div>

        <p className="px-5 pb-6 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-ink-faint dark:text-slate-600 lg:pb-3">
          © {new Date().getFullYear()} STRONEX · ROOT SQUAD
        </p>
      </div>
    </div>
  );
}
