import Link from "next/link";

interface PvLogoProps {
  light?: boolean;
  className?: string;
  href?: string;
}

/** Logo STRONEX versi Positivus: mark bintang lime + wordmark. */
export default function PvLogo({ light = false, className = "", href = "/" }: PvLogoProps) {
  const content = (
    <>
      <svg
        viewBox="0 0 40 40"
        className="h-9 w-9 shrink-0"
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="1.5" y="1.5" width="37" height="37" rx="10" fill="#B9FF66" stroke="#191A23" strokeWidth="3" />
        <path
          d="M20 8 L22.4 16.2 L30.5 18.6 L22.4 21 L20 29.2 L17.6 21 L9.5 18.6 L17.6 16.2 Z"
          fill="#191A23"
        />
        <circle cx="28.5" cy="28.5" r="2.6" fill="#191A23" />
      </svg>
      <span
        className={`text-[24px] font-bold leading-none tracking-tight ${
          light ? "text-white" : "text-pv-ink"
        }`}
      >
        STRONEX
      </span>
    </>
  );

  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 ${className}`}
      aria-label="STRONEX - beranda"
    >
      {content}
    </Link>
  );
}
