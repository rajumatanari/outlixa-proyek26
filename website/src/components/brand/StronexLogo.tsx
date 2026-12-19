import Image from "next/image";
import Link from "next/link";
import logoStronex from "./logo-title.png";

interface BrandMarkProps {
  className?: string;
  /** Ukuran sisi mark (px). */
  size?: number;
}

/**
 * Mark STRONEX — logo resmi dari folder brand.
 * Dipakai berdiri sendiri (favicon, avatar) maupun di dalam wordmark.
 */
export function BrandMark({ className = "", size = 40 }: BrandMarkProps) {
  return (
    <Image
      src={logoStronex}
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      className={`shrink-0 object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

interface StronexLogoProps {
  href?: string;
  showText?: boolean;
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  markClassName?: string;
}

const MARK_SIZE = { sm: 32, md: 38, lg: 46 };
const TEXT_SIZE = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-xl",
};

/**
 * Logo lengkap STRONEX (mark + wordmark). Bila `href` diberikan,
 * seluruh logo menjadi tautan (default ke beranda).
 */
export default function StronexLogo({
  href = "/",
  showText = true,
  subtitle,
  size = "md",
  className = "",
  markClassName = "",
}: StronexLogoProps) {
  const content = (
    <>
      <BrandMark size={MARK_SIZE[size]} className={markClassName} />
      {showText && (
        <span className="flex min-w-0 flex-col leading-none">
          <span
            className={`font-heading font-extrabold tracking-tight text-ink dark:text-white ${TEXT_SIZE[size]}`}
          >
            STRONEX
          </span>
          {subtitle && (
            <span className="mt-1 truncate text-[11px] font-medium tracking-wide text-ink-soft dark:text-slate-400">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </>
  );

  if (!href) {
    return <span className={`inline-flex items-center gap-2.5 ${className}`}>{content}</span>;
  }

  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${className}`}
      aria-label="STRONEX — beranda"
    >
      {content}
    </Link>
  );
}
