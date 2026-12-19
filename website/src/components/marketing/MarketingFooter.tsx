import Link from "next/link";
import StronexLogo from "@/components/brand/StronexLogo";

const PRODUK = [
  { label: "Fitur", href: "/fitur" },
  { label: "Solusi", href: "/solusi" },
  { label: "Harga", href: "/pricing" },
  { label: "Tentang", href: "/tentang" },
  { label: "FAQ", href: "/#faq" },
];

const AKUN = [
  { label: "Masuk", href: "/login" },
  { label: "Daftar Gratis", href: "/register" },
  { label: "Panel Pengelola", href: "/masuk-pengelola" },
];

/** Footer publik STRONEX dengan kredit tim ROOT SQUAD. */
export default function MarketingFooter() {
  return (
    <footer
      id="tentang"
      className="relative border-t border-line/70 bg-surface/60 dark:border-line-dark/70 dark:bg-surface-dark/40"
    >
      <div className="stronex-container py-14">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <StronexLogo href="/" size="md" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft dark:text-slate-400">
              Aplikasi kasir dan manajemen stok untuk toko, kafe, dan bisnis multi-outlet. Penjualan, stok,
              pembelian, dan laporan dalam satu sistem.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold text-ink dark:text-white">Produk</h3>
            <ul className="mt-4 space-y-2.5">
              {PRODUK.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-ink-soft transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-primary-light"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold text-ink dark:text-white">Akun</h3>
            <ul className="mt-4 space-y-2.5">
              {AKUN.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-ink-soft transition-colors hover:text-primary dark:text-slate-400 dark:hover:text-primary-light"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-xs text-ink-faint dark:border-line-dark dark:text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} STRONEX. Seluruh hak cipta dilindungi.</p>
          <p>Dibuat oleh ROOT SQUAD.</p>
        </div>
      </div>
    </footer>
  );
}
