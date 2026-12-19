const INK = "#191A23";
const LIME = "#B9FF66";
const MIST = "#F3F3F3";
const SKIN = "#F4CDAA";

const STAR =
  "M0 -14 L3.4 -3.4 L14 0 L3.4 3.4 L0 14 L-3.4 3.4 L-14 0 L-3.4 -3.4 Z";

function Star({ size = 22, color = INK }: { size?: number; color?: string }) {
  return (
    <svg viewBox="-16 -16 32 32" width={size} height={size} aria-hidden="true">
      <path d={STAR} fill={color} />
    </svg>
  );
}

/** Ilustrasi hero: toko, struk, dan grafik penjualan. */
export function PvHeroArt() {
  return (
    <svg
      viewBox="0 0 600 560"
      className="h-auto w-full max-w-[560px]"
      role="img"
      aria-label="Ilustrasi toko dengan kasir, struk, dan grafik penjualan"
    >
      <ellipse cx="300" cy="520" rx="238" ry="24" fill={MIST} className="pv-art-shadow" />

      <g transform="translate(486 84)">
        <g className="pv-float">
          <circle r="38" fill={LIME} stroke={INK} strokeWidth="3" />
          <g transform="translate(-14 -14)">
            <Star size={28} />
          </g>
        </g>
      </g>

      <g transform="translate(88 262)">
        <g className="pv-float-slow">
          <circle r="15" fill={LIME} stroke={INK} strokeWidth="3" />
        </g>
      </g>

      <g transform="translate(300 34)" opacity="0.9">
        <g className="pv-spin-slow">
          <Star size={26} color={INK} />
        </g>
      </g>

      <g transform="translate(110 180)">
        <rect width="330" height="278" rx="26" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <path
          d="M0 26 A26 26 0 0 1 26 0 H304 A26 26 0 0 1 330 26 V70 H0 Z"
          fill={LIME}
          stroke={INK}
          strokeWidth="3"
        />
        <text
          x="165"
          y="46"
          textAnchor="middle"
          fontSize="30"
          fontWeight="700"
          letterSpacing="2"
          fill={INK}
        >
          STRONEX
        </text>

        <path d="M0 78 H330 V94 H0 Z" fill={INK} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={`awning-${i}`}
            d={`M${i * 66} 94 h66 v10 c0 12 -10 20 -33 20 c-23 0 -33 -8 -33 -20 Z`}
            fill={i % 2 === 0 ? LIME : "#FFFFFF"}
            stroke={INK}
            strokeWidth="3"
          />
        ))}

        <rect x="34" y="146" width="148" height="104" rx="12" fill={MIST} stroke={INK} strokeWidth="3" />
        <rect x="48" y="160" width="120" height="42" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
        <path d="M60 208 h96" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M60 224 h64" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.45" />
        <path d="M56 300 h104" stroke={INK} strokeWidth="3" />

        <rect x="202" y="146" width="94" height="132" rx="10" fill={MIST} stroke={INK} strokeWidth="3" />
        <circle cx="249" cy="198" r="8" fill={LIME} stroke={INK} strokeWidth="2" />
        <path d="M222 258 h54" stroke={INK} strokeWidth="3" strokeLinecap="round" />

        <rect x="24" y="250" width="92" height="28" rx="8" fill={LIME} stroke={INK} strokeWidth="2" />
        <text x="70" y="270" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK}>
          KASIR
        </text>
      </g>

      <g transform="translate(402 122) rotate(8)">
        <g className="pv-float">
          <rect width="150" height="196" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
          <rect x="0" y="0" width="150" height="40" rx="14" fill={LIME} stroke={INK} strokeWidth="3" />
          <path d="M0 22 h150" stroke={INK} strokeWidth="3" />
          <text x="18" y="30" fontSize="13" fontWeight="700" fill={INK}>
            STRUK
          </text>
          {[0, 1, 2, 3].map((i) => (
            <g key={`baris-${i}`}>
              <rect x="18" y={62 + i * 24} width={i === 0 ? 92 : 66} height="7" rx="3.5" fill={INK} opacity="0.75" />
              <rect x="104" y={62 + i * 24} width="28" height="7" rx="3.5" fill={LIME} stroke={INK} strokeWidth="1.5" />
            </g>
          ))}
          <rect x="18" y="164" width="114" height="1.5" fill={INK} opacity="0.35" />
          <rect x="18" y="174" width="58" height="8" rx="4" fill={INK} />
          <rect x="106" y="174" width="26" height="8" rx="4" fill={INK} />
        </g>
      </g>

      <g transform="translate(52 356) rotate(-7)">
        <rect width="176" height="140" rx="16" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <rect x="14" y="14" width="70" height="9" rx="4.5" fill={INK} opacity="0.8" />
        <rect x="14" y="66" width="22" height="56" rx="6" fill={INK} />
        <rect x="46" y="52" width="22" height="70" rx="6" fill={LIME} stroke={INK} strokeWidth="2.5" />
        <rect x="78" y="78" width="22" height="44" rx="6" fill={INK} opacity="0.75" />
        <rect x="110" y="38" width="22" height="84" rx="6" fill={LIME} stroke={INK} strokeWidth="2.5" />
        <path d="M16 44 L52 32 L86 40 L132 18" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M124 16 L136 16 L134 28" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      <g transform="translate(498 424)">
        <g className="pv-float-slow">
          <circle r="30" fill={LIME} stroke={INK} strokeWidth="3" />
          <circle r="21" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="4 5" />
          <text x="0" y="5" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>
            Rp
          </text>
        </g>
      </g>

      <g transform="translate(398 66)">
        <Star size={18} color={LIME} />
      </g>
    </svg>
  );
}

const ORBIT_TILE = [
  { x: 264, y: 44, glyph: "cart", lime: true, float: "pv-float" },
  { x: 437, y: 144, glyph: "box", lime: false, float: "pv-float-slow" },
  { x: 437, y: 344, glyph: "chart", lime: false, float: "pv-float" },
  { x: 264, y: 444, glyph: "shield", lime: false, float: "pv-float-slow" },
  { x: 91, y: 344, glyph: "receipt", lime: false, float: "pv-float" },
  { x: 91, y: 144, glyph: "users", lime: false, float: "pv-float-slow" },
] as const;

function OrbitGlyph({ jenis }: { jenis: (typeof ORBIT_TILE)[number]["glyph"] }) {
  if (jenis === "cart") {
    return (
      <>
        <path
          d="M-12 -9 h5 l4 13 h13 l3.5 -9 h-16"
          stroke={INK}
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="-5" cy="9" r="2.4" fill={INK} />
        <circle cx="6" cy="9" r="2.4" fill={INK} />
      </>
    );
  }

  if (jenis === "box") {
    return (
      <>
        <path
          d="M-11 -4 L0 -11 L11 -4 V9 L0 16 L-11 9 Z"
          stroke={INK}
          strokeWidth="2.6"
          fill="none"
          strokeLinejoin="round"
        />
        <path d="M-11 -4 L0 3 L11 -4" stroke={INK} strokeWidth="2.6" fill="none" strokeLinejoin="round" />
        <path d="M0 3 V16" stroke={INK} strokeWidth="2.6" />
      </>
    );
  }

  if (jenis === "chart") {
    return (
      <>
        <rect x="-12" y="-1" width="6" height="13" rx="1.5" fill={INK} />
        <rect x="-3" y="-8" width="6" height="20" rx="1.5" fill={LIME} stroke={INK} strokeWidth="2" />
        <rect x="6" y="-4" width="6" height="16" rx="1.5" fill={INK} />
      </>
    );
  }

  if (jenis === "shield") {
    return (
      <>
        <path
          d="M0 -13 L11 -7 V2 C11 8 6 12 0 14 C-6 12 -11 8 -11 2 V-7 Z"
          stroke={INK}
          strokeWidth="2.6"
          fill="none"
          strokeLinejoin="round"
        />
        <path
          d="M-5 0 l4 4 7 -8"
          stroke={INK}
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    );
  }

  if (jenis === "receipt") {
    return (
      <>
        <path
          d="M-8 -12 h16 v23 l-4 -3 -4 3 -4 -3 -4 3 z"
          stroke={INK}
          strokeWidth="2.6"
          fill="none"
          strokeLinejoin="round"
        />
        <path d="M-4 -6 h8" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M-4 -1 h8" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      </>
    );
  }

  return (
    <>
      <circle cx="-4" cy="-6" r="4.5" stroke={INK} strokeWidth="2.6" fill="none" />
      <path
        d="M-12 9 c0 -6 3.5 -9 8 -9 s8 3 8 9"
        stroke={INK}
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="9" cy="-2" r="3.2" stroke={INK} strokeWidth="2.4" fill="none" />
    </>
  );
}

/** Ilustrasi hero halaman fitur: modul mengorbit di sekitar mark STRONEX. */
export function PvFeatureArt() {
  return (
    <svg
      viewBox="0 0 600 560"
      className="h-auto w-full max-w-[560px]"
      role="img"
      aria-label="Ilustrasi modul fitur STRONEX saling terhubung"
    >
      <ellipse cx="300" cy="530" rx="196" ry="18" fill={MIST} />

      <g transform="translate(300 280)">
        <g className="pv-spin-slow">
          <circle
            r="200"
            fill="none"
            stroke={INK}
            strokeWidth="2.5"
            strokeDasharray="2 12"
            strokeLinecap="round"
            opacity="0.5"
          />
        </g>
      </g>

      <g transform="translate(300 280)">
        <rect x="-106" y="-106" width="212" height="212" rx="46" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <rect x="-84" y="-84" width="168" height="168" rx="36" fill={LIME} stroke={INK} strokeWidth="3" />
        <g transform="translate(0 -22)">
          <Star size={46} />
        </g>
        <text
          x="0"
          y="48"
          textAnchor="middle"
          fontSize="19"
          fontWeight="700"
          letterSpacing="2.5"
          fill={INK}
        >
          STRONEX
        </text>
      </g>

      {ORBIT_TILE.map((t) => (
        <g key={t.glyph} transform={`translate(${t.x} ${t.y})`}>
          <g className={t.float}>
            <rect x="5" y="6" width="72" height="72" rx="18" fill={INK} />
            <rect width="72" height="72" rx="18" fill={t.lime ? LIME : "#FFFFFF"} stroke={INK} strokeWidth="3" />
            <circle
              cx="36"
              cy="36"
              r="20"
              fill={t.lime ? "#FFFFFF" : LIME}
              stroke={INK}
              strokeWidth="2.5"
            />
            <g transform="translate(36 36)">
              <OrbitGlyph jenis={t.glyph} />
            </g>
          </g>
        </g>
      ))}

      <g transform="translate(86 64)">
        <g className="pv-spin-slow">
          <Star size={26} color={INK} />
        </g>
      </g>

      <g transform="translate(500 66)">
        <Star size={18} color={LIME} />
      </g>

      <g transform="translate(58 276)">
        <g className="pv-float-slow">
          <circle r="13" fill={LIME} stroke={INK} strokeWidth="3" />
        </g>
      </g>

      <g transform="translate(515 452)">
        <g className="pv-float">
          <circle r="28" fill={LIME} stroke={INK} strokeWidth="3" />
          <path
            d="M-11 1 l7 8 15 -16"
            stroke={INK}
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );
}

/** Ilustrasi hero halaman solusi: tiga peran bekerja beriringan. */
export function PvSolutionArt() {
  return (
    <svg
      viewBox="0 0 600 560"
      className="h-auto w-full max-w-[560px]"
      role="img"
      aria-label="Ilustrasi peran pemilik, admin, dan kasir bekerja dengan data yang sama"
    >
      <ellipse cx="300" cy="520" rx="205" ry="18" fill={MIST} />

      <path
        d="M150 176 C 210 74, 390 74, 450 176"
        stroke={INK}
        strokeWidth="3"
        strokeDasharray="2 11"
        strokeLinecap="round"
        fill="none"
        opacity="0.45"
      />

      <g transform="translate(70 96)">
        <g className="pv-spin-slow">
          <Star size={24} color={INK} />
        </g>
      </g>

      <g transform="translate(300 52)">
        <g className="pv-float-slow">
          <Star size={20} color={LIME} />
        </g>
      </g>

      <g transform="translate(112 196) rotate(-8)">
        <rect width="150" height="240" rx="18" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <rect width="150" height="38" rx="18" fill={LIME} stroke={INK} strokeWidth="3" />
        <text x="75" y="24" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1.5" fill={INK}>
          PEMILIK
        </text>
        <rect x="18" y="64" width="16" height="54" rx="5" fill={INK} />
        <rect x="42" y="50" width="16" height="68" rx="5" fill={LIME} stroke={INK} strokeWidth="2.5" />
        <rect x="66" y="78" width="16" height="40" rx="5" fill={INK} opacity="0.75" />
        <path d="M18 126 H132" stroke={INK} strokeWidth="2.5" opacity="0.3" />
        <rect x="18" y="142" width="114" height="26" rx="8" fill={MIST} stroke={INK} strokeWidth="2.5" />
        <rect x="26" y="152" width="42" height="7" rx="3.5" fill={INK} opacity="0.6" />
        <rect x="18" y="178" width="114" height="26" rx="8" fill={MIST} stroke={INK} strokeWidth="2.5" />
        <rect x="26" y="188" width="28" height="7" rx="3.5" fill={INK} opacity="0.6" />
        <circle cx="118" cy="155" r="4" fill={LIME} stroke={INK} strokeWidth="1.5" />
        <circle cx="118" cy="191" r="4" fill={LIME} stroke={INK} strokeWidth="1.5" />
      </g>

      <g transform="translate(338 196) rotate(8)">
        <rect width="150" height="240" rx="18" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <rect width="150" height="38" rx="18" fill={LIME} stroke={INK} strokeWidth="3" />
        <text x="75" y="24" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1.5" fill={INK}>
          ADMIN
        </text>
        <rect x="18" y="52" width="114" height="38" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
        <circle cx="37" cy="71" r="10" fill={LIME} stroke={INK} strokeWidth="2.5" />
        <rect x="54" y="62" width="62" height="7" rx="3.5" fill={INK} opacity="0.7" />
        <rect x="54" y="76" width="38" height="6" rx="3" fill={INK} opacity="0.3" />
        <rect x="18" y="98" width="114" height="38" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
        <circle cx="37" cy="117" r="10" fill={LIME} stroke={INK} strokeWidth="2.5" />
        <rect x="54" y="108" width="48" height="7" rx="3.5" fill={INK} opacity="0.7" />
        <rect x="54" y="122" width="30" height="6" rx="3" fill={INK} opacity="0.3" />
        <rect x="18" y="150" width="54" height="30" rx="8" fill={MIST} stroke={INK} strokeWidth="2.5" />
        <rect x="26" y="162" width="30" height="6" rx="3" fill={INK} opacity="0.5" />
        <rect x="78" y="150" width="54" height="30" rx="8" fill={LIME} stroke={INK} strokeWidth="2.5" />
        <rect x="86" y="162" width="26" height="6" rx="3" fill={INK} opacity="0.7" />
        <path d="M18 196 H132" stroke={INK} strokeWidth="2.5" opacity="0.3" />
        <rect x="18" y="206" width="80" height="7" rx="3.5" fill={INK} opacity="0.45" />
      </g>

      <g transform="translate(225 130)">
        <rect width="150" height="240" rx="18" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <rect width="150" height="38" rx="18" fill={LIME} stroke={INK} strokeWidth="3" />
        <text x="75" y="24" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1.5" fill={INK}>
          KASIR
        </text>
        {[0, 1, 2].map((i) => (
          <g key={`baris-${i}`}>
            <rect x="18" y={58 + i * 22} width="68" height="7" rx="3.5" fill={INK} opacity="0.7" />
            <rect
              x="104"
              y={58 + i * 22}
              width="28"
              height="7"
              rx="3.5"
              fill={LIME}
              stroke={INK}
              strokeWidth="1.5"
            />
          </g>
        ))}
        <path d="M18 132 H132" stroke={INK} strokeWidth="2.5" opacity="0.35" />
        <rect x="18" y="142" width="50" height="8" rx="4" fill={INK} />
        <rect x="98" y="142" width="34" height="8" rx="4" fill={INK} />
        <rect x="18" y="170" width="114" height="32" rx="10" fill={INK} />
        <text x="75" y="191" textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="1.5" fill="#FFFFFF">
          BAYAR
        </text>
      </g>

      <g transform="translate(64 408)">
        <g className="pv-float-slow">
          <circle r="13" fill={LIME} stroke={INK} strokeWidth="3" />
        </g>
      </g>

      <g transform="translate(526 236)">
        <g className="pv-float">
          <circle r="12" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
          <circle r="3" fill={INK} />
        </g>
      </g>

      <g transform="translate(514 462)">
        <g className="pv-float">
          <circle r="27" fill={LIME} stroke={INK} strokeWidth="3" />
          <path d="M-11 0 H11" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="-11" cy="0" r="3.5" fill={INK} />
          <circle cx="11" cy="0" r="3.5" fill={INK} />
        </g>
      </g>
    </svg>
  );
}

const ART_VARIANT = {
  mist: { tile: LIME, icon: INK },
  lime: { tile: "#FFFFFF", icon: INK },
  ink: { tile: LIME, icon: INK },
} as const;

/** Panel ikon dekoratif untuk kartu fitur. */
export function PvServiceArt({
  icon,
  variant,
}: {
  icon: string;
  variant: keyof typeof ART_VARIANT;
}) {
  const warna = ART_VARIANT[variant];

  return (
    <div className="relative h-[132px] w-[152px] shrink-0 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
      <span
        className="absolute bottom-1 left-0 h-16 w-16 rounded-full border-[3px] border-pv-ink"
        style={{ background: LIME }}
      />
      <span className="absolute right-1 top-1 text-pv-ink">
        <Star size={24} color={variant === "ink" ? LIME : INK} />
      </span>
      <span className="absolute right-4 top-12 h-3 w-3 rounded-full border-2 border-pv-ink bg-white" />
      <span className="absolute bottom-8 left-12 h-2.5 w-2.5 rotate-45 bg-pv-ink" />
      <div
        className="absolute left-6 top-2 flex h-[88px] w-[88px] items-center justify-center rounded-[22px] border-[3px] border-pv-ink shadow-pv"
        style={{ background: warna.tile }}
      >
        <i className={`fa-solid ${icon} text-[36px]`} style={{ color: warna.icon }} aria-hidden="true" />
      </div>
    </div>
  );
}

const AVATAR = {
  1: { bg: LIME, shirt: INK, hair: INK, hairPath: "M35 46 C35 26 44 17 60 17 C77 17 85 28 85 47 C78 34 69 30 60 30 C50 30 42 35 35 46 Z" },
  2: { bg: MIST, shirt: LIME, hair: "#5B3A29", hairPath: "M34 50 C30 24 46 14 60 14 C78 14 88 26 85 52 C82 38 76 32 68 30 C58 38 44 38 34 50 Z" },
  3: { bg: "#E9F5D8", shirt: "#FFFFFF", hair: INK, hairPath: "M36 44 C36 24 48 16 60 16 C74 16 84 25 84 44 C76 34 68 30 60 30 C50 30 42 34 36 44 Z" },
} as const;

/** Avatar datar untuk kartu peran. */
export function PvAvatar({ variant, className = "" }: { variant: 1 | 2 | 3; className?: string }) {
  const a = AVATAR[variant];
  const clip = `pv-avatar-clip-${variant}`;

  return (
    <svg
      viewBox="0 0 120 120"
      className={`h-24 w-24 ${className}`}
      role="img"
      aria-label="Ilustrasi pengguna STRONEX"
    >
      <defs>
        <clipPath id={clip}>
          <circle cx="60" cy="60" r="56" />
        </clipPath>
      </defs>
      <circle cx="60" cy="60" r="57" fill={a.bg} stroke={INK} strokeWidth="3" />
      <g clipPath={`url(#${clip})`}>
        <path
          d="M14 124 C18 92 36 80 60 80 C84 80 102 92 106 124 Z"
          fill={a.shirt}
          stroke={INK}
          strokeWidth="3"
        />
        <rect x="50" y="64" width="20" height="20" rx="7" fill={SKIN} stroke={INK} strokeWidth="2.5" />
        <circle cx="60" cy="48" r="24" fill={SKIN} stroke={INK} strokeWidth="3" />
        <circle cx="35" cy="50" r="4" fill={SKIN} stroke={INK} strokeWidth="2.5" />
        <circle cx="85" cy="50" r="4" fill={SKIN} stroke={INK} strokeWidth="2.5" />
        <path d={a.hairPath} fill={a.hair} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="51" cy="50" r="2.4" fill={INK} />
        <circle cx="69" cy="50" r="2.4" fill={INK} />
        <path d="M53 59 C57 63 63 63 67 59" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Ilustrasi banner CTA: pertumbuhan penjualan. */
export function PvCtaArt() {
  return (
    <svg
      viewBox="0 0 420 300"
      className="h-auto w-full max-w-[420px]"
      role="img"
      aria-label="Ilustrasi grafik penjualan naik"
    >
      <circle cx="210" cy="150" r="112" fill={LIME} stroke={INK} strokeWidth="3" />
      <g transform="translate(92 68)">
        <rect width="236" height="164" rx="18" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
        <rect x="20" y="20" width="86" height="9" rx="4.5" fill={INK} opacity="0.8" />
        <rect x="20" y="86" width="26" height="58" rx="7" fill={INK} opacity="0.75" />
        <rect x="56" y="66" width="26" height="78" rx="7" fill={LIME} stroke={INK} strokeWidth="2.5" />
        <rect x="92" y="94" width="26" height="50" rx="7" fill={INK} opacity="0.75" />
        <rect x="128" y="48" width="26" height="96" rx="7" fill={LIME} stroke={INK} strokeWidth="2.5" />
        <path d="M170 122 L190 96 L210 104 L228 58" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M216 56 L232 54 L230 70" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(348 56)">
        <g className="pv-float">
          <circle r="26" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
          <g transform="translate(-11 -11)">
            <Star size={22} color={INK} />
          </g>
        </g>
      </g>
      <g transform="translate(66 214)">
        <g className="pv-float-slow">
          <circle r="20" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
          <text x="0" y="5" textAnchor="middle" fontSize="12" fontWeight="700" fill={INK}>
            Rp
          </text>
        </g>
      </g>
    </svg>
  );
}

/** Ilustrasi formulir kontak: pesawat kertas. */
export function PvContactArt() {
  return (
    <svg
      viewBox="0 0 420 380"
      className="h-auto w-full max-w-[380px]"
      role="img"
      aria-label="Ilustrasi pesan terkirim"
    >
      <circle cx="214" cy="190" r="140" fill={LIME} stroke={INK} strokeWidth="3" />
      <g transform="translate(126 104)">
        <g className="pv-float">
          <path
            d="M12 68 L150 8 L104 150 L68 100 L12 68 Z"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M150 8 L68 100" stroke={INK} strokeWidth="3" />
          <path d="M68 100 L64 134 L88 116" fill={INK} opacity="0.85" />
          <path d="M20 88 L92 96" stroke={INK} strokeWidth="3" strokeDasharray="6 7" strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(74 86)">
        <Star size={26} color={INK} />
      </g>
      <g transform="translate(330 286)">
        <Star size={20} color="#FFFFFF" />
      </g>
      <path
        d="M112 300 C150 330 246 334 300 306"
        stroke={INK}
        strokeWidth="3"
        strokeDasharray="7 9"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
