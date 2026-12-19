"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const CX = 320;
const CY = 235;

/** Proyeksi isometrik titik (x, y, z) ke koordinat SVG. */
function p(x: number, y: number, z: number): [number, number] {
  return [
    Math.round((CX + (x - y) * 51.96) * 100) / 100,
    Math.round((CY + (x + y) * 30 - z * 60) * 100) / 100,
  ];
}

function pts(...arr: [number, number, number][]): string {
  return arr.map(([x, y, z]) => p(x, y, z).join(",")).join(" ");
}

/** Quad pada dinding depan (y = 2.6) — dipakai untuk jendela, pintu & produk. */
function depan(x1: number, x2: number, z1: number, z2: number): string {
  return pts([x1, 2.6, z1], [x2, 2.6, z1], [x2, 2.6, z2], [x1, 2.6, z2]);
}

/** Penundaan animasi `sx-*` melalui CSS variable. */
function d(ms: number): CSSProperties {
  return { "--sx-delay": `${ms}ms` } as CSSProperties;
}

const PRODUK = [
  { q: depan(1.05, 1.22, 0.92, 1.24), fill: "#F5B544" },
  { q: depan(1.3, 1.47, 0.92, 1.2), fill: "#059669" },
  { q: depan(1.55, 1.74, 0.92, 1.26), fill: "#8B7CF6" },
  { q: depan(1.82, 1.99, 0.92, 1.18), fill: "#F08A7A" },
  { q: depan(2.08, 2.25, 0.92, 1.24), fill: "#F5B544" },
  { q: depan(2.28, 2.45, 0.92, 1.2), fill: "#059669" },
  { q: depan(1.05, 1.26, 1.47, 1.75), fill: "#8B7CF6" },
  { q: depan(1.36, 1.55, 1.47, 1.72), fill: "#059669" },
  { q: depan(1.68, 1.9, 1.47, 1.76), fill: "#F5B544" },
  { q: depan(1.98, 2.16, 1.47, 1.7), fill: "#F08A7A" },
  { q: depan(2.24, 2.45, 1.47, 1.74), fill: "#8B7CF6" },
];

const STOK_MENIPIS = [
  { nama: "Kopi Susu", sisa: 3 },
  { nama: "Teh Melati", sisa: 5 },
  { nama: "Gula Aren", sisa: 2 },
];

/** Bintang kecil & koin yang naik berulang di atas toko. */
const SPARKLES = [
  { x: 248, y: 132, delay: 0, fill: "#F5B544", kind: "star" },
  { x: 402, y: 108, delay: 1100, fill: "#059669", kind: "star" },
  { x: 332, y: 82, delay: 2200, fill: "#3B82F6", kind: "star" },
  { x: 198, y: 196, delay: 700, fill: "#F5B544", kind: "coin" },
  { x: 448, y: 172, delay: 1800, fill: "#F5B544", kind: "coin" },
] as const;

const STAR = "M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z";

/**
 * Visual toko 3D isometrik ringan — SVG vektor (bukan WebGL) sehingga cepat
 * dan tajam di semua layar. Gerakan: drift kamera idle, entrance bertahap,
 * kanopi bergoyang, sparkles naik, parallax pointer (desktop), serta panel
 * UI mengambang. Semua animasi dijeda saat di luar viewport dan dihormati
 * untuk `prefers-reduced-motion`.
 */
export default function ShopScene3D() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);

  /* Parallax pointer: kamera mengikuti kursor, kartu memiliki kedalaman beda. */
  useEffect(() => {
    const wrap = wrapRef.current;
    const scene = sceneRef.current;
    if (!wrap || !scene) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const presisi = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !presisi) return;

    let raf = 0;

    const setGerak = (px: number, py: number) => {
      scene.style.setProperty("--rx", `${(-py * 7).toFixed(2)}deg`);
      scene.style.setProperty("--ry", `${(px * 9).toFixed(2)}deg`);
      scene.querySelectorAll<HTMLElement>("[data-depth]").forEach((el) => {
        const depth = Number(el.dataset.depth ?? 0);
        el.style.transform = `translate3d(${(-px * depth).toFixed(1)}px, ${(-py * depth).toFixed(1)}px, 0)`;
      });
    };

    const onMove = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setGerak(px, py));
    };

    const onLeave = () => {
      scene.style.setProperty("--rx", "0deg");
      scene.style.setProperty("--ry", "0deg");
      scene.querySelectorAll<HTMLElement>("[data-depth]").forEach((el) => {
        el.style.transform = "translate3d(0,0,0)";
      });
    };

    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    return () => {
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  /* Jeda animasi saat adegan di luar viewport agar baterai/CPU hemat. */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        wrap.classList.toggle("sx-paused", !entry?.isIntersecting);
      },
      { threshold: 0.04 }
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="relative mx-auto w-full max-w-[560px]">
      {/* Aura di belakang toko */}
      <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
        <div className="h-[72%] w-[82%] animate-pulse-soft rounded-full bg-primary/[0.04]" />
      </div>

      {/* Drift kamera idle */}
      <div className="sx-drift">
        <div
          ref={sceneRef}
          className="relative"
          style={{
            transform: "perspective(1300px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))",
            transformStyle: "preserve-3d",
            transition: "transform 260ms cubic-bezier(0.22,1,0.36,1)",
          }}
        >
          <svg
            viewBox="0 0 640 520"
            role="img"
            aria-label="Ilustrasi toko modern isometrik dengan rak produk, kasir, dan panel penjualan"
            className="w-full drop-shadow-[0_10px_24px_rgba(15,23,42,0.10)]"
          >
            {/* Semua isian solid — tema datar tanpa gradien warna. */}

            {/* Lantai */}
            <g className="sx-in" style={d(0)}>
              <polygon
                points={pts([-0.3, -0.3, 0], [3.7, -0.3, 0], [3.7, 3.7, 0], [-0.3, 3.7, 0])}
                fill="#FFFFFF"
                stroke="#E2E8F0"
                strokeWidth="1.5"
              />
              <ellipse cx="320" cy="360" rx="172" ry="52" fill="#0F172A" fillOpacity={0.08} />
            </g>

            {/* Badan bangunan + bayangan + vent */}
            <g className="sx-in" style={d(90)}>
              <ellipse
                cx="300"
                cy="352"
                rx="118"
                ry="32"
                fill="#0F172A"
                fillOpacity={0.08}
                className="sx-shadow"
              />
              <polygon
                points={pts([3.3, 0.8, 0], [3.3, 2.6, 0], [3.3, 2.6, 2], [3.3, 0.8, 2])}
                fill="#E8EEF6"
              />
              <polygon
                points={pts([0.7, 2.6, 0], [3.3, 2.6, 0], [3.3, 2.6, 2], [0.7, 2.6, 2])}
                fill="#FFFFFF"
              />
              <polygon
                points={pts([0.7, 0.8, 2], [3.3, 0.8, 2], [3.3, 2.6, 2], [0.7, 2.6, 2])}
                fill="#F8FAFC"
                stroke="#E2E8F0"
                strokeWidth="1.5"
              />
              <g className="sx-bob">
                <polygon
                  points={pts([1.1, 1.1, 2], [1.6, 1.1, 2], [1.6, 1.1, 2.35], [1.1, 1.1, 2.35])}
                  fill="#E2E7F1"
                />
                <polygon
                  points={pts([1.6, 1.1, 2], [1.6, 1.5, 2], [1.6, 1.5, 2.35], [1.6, 1.1, 2.35])}
                  fill="#D3DAE8"
                />
                <polygon
                  points={pts([1.1, 1.1, 2.35], [1.6, 1.1, 2.35], [1.6, 1.5, 2.35], [1.1, 1.5, 2.35])}
                  fill="#F1F4FA"
                  stroke="#DBEAFE"
                  strokeWidth="1"
                />
              </g>
            </g>

            {/* Jendela kaca, rak, dan produk yang muncul berurutan */}
            <g className="sx-in" style={d(200)}>
              <polygon
                points={depan(0.95, 2.55, 0.35, 1.68)}
                fill="#EFF6FF"
                stroke="#DBEAFE"
                strokeWidth="2"
              />
              <polygon points={depan(0.95, 2.55, 0.92, 1.0)} fill="#DBEAFE" />
              <polygon points={depan(0.95, 2.55, 1.47, 1.55)} fill="#DBEAFE" />
              {PRODUK.map((pr, i) => (
                <polygon
                  key={i}
                  points={pr.q}
                  fill={pr.fill}
                  opacity="0.92"
                  className="sx-in"
                  style={d(240 + i * 40)}
                />
              ))}
              <polygon points={depan(0.95, 1.6, 0.35, 1.68)} fill="#FFFFFF" opacity="0.28" />
            </g>

            {/* Pintu */}
            <g className="sx-in" style={d(300)}>
              <polygon points={depan(2.62, 3.06, 0, 1.32)} fill="#1D4ED8" />
              <polygon points={depan(2.7, 2.86, 0.18, 1.15)} fill="#8B7CF6" opacity="0.85" />
              <circle cx={p(2.95, 2.6, 0.66)[0]} cy={p(2.95, 2.6, 0.66)[1]} r="2.4" fill="#8CF0DA" />
            </g>

            {/* Kanopi berwarna yang bergoyang lembut */}
            <g className="sx-in" style={d(360)}>
              <g className="sx-sway">
                <polygon
                  points={pts([0.7, 2.6, 2], [3.3, 2.6, 2], [3.3, 3.05, 1.95], [0.7, 3.05, 1.95])}
                  fill="#2563EB"
                />
                <polygon
                  points={pts([0.7, 3.05, 1.95], [3.3, 3.05, 1.95], [3.3, 3.05, 1.83], [0.7, 3.05, 1.83])}
                  fill="#1D4ED8"
                  opacity="0.55"
                />
              </g>
            </g>

            {/* Peti di luar toko */}
            <g className="sx-in" style={d(430)}>
              <polygon
                points={pts([0.35, 2.9, 0], [0.75, 2.9, 0], [0.75, 2.9, 0.42], [0.35, 2.9, 0.42])}
                fill="#F5B544"
              />
              <polygon
                points={pts([0.35, 2.9, 0], [0.35, 3.3, 0], [0.35, 3.3, 0.42], [0.35, 2.9, 0.42])}
                fill="#E3A233"
              />
              <polygon
                points={pts([0.35, 2.9, 0.42], [0.75, 2.9, 0.42], [0.75, 3.3, 0.42], [0.35, 3.3, 0.42])}
                fill="#F7C264"
                stroke="#E3A233"
                strokeWidth="1"
              />
            </g>

            {/* Sparkles & koin yang naik */}
            <g aria-hidden="true">
              {SPARKLES.map((s, i) => (
                <g key={i} transform={`translate(${s.x},${s.y})`}>
                  {s.kind === "star" ? (
                    <path d={STAR} fill={s.fill} className="sx-rise" style={d(s.delay)} />
                  ) : (
                    <g className="sx-rise" style={d(s.delay)}>
                      <circle r="7" fill={s.fill} stroke="#E3A233" strokeWidth="1.5" />
                      <circle r="3.2" fill="#FFE3A8" />
                    </g>
                  )}
                </g>
              ))}
            </g>
          </svg>

          {/* Panel UI mengambang */}
          <div data-depth="30" className="absolute -left-1 top-6 sm:-left-4 sm:top-10">
            <div
              className="animate-floaty rounded-2xl border border-line bg-surface/95 p-3.5 shadow-lift backdrop-blur dark:border-line-dark dark:bg-surface-dark/95"
              style={{ animationDelay: "-1.2s" }}
            >
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-faint">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-primary-soft text-primary">
                  <i className="fa-solid fa-bolt text-[9px]" aria-hidden="true" />
                </span>
                Penjualan hari ini
              </div>
              <p className="mt-1.5 font-heading text-lg font-bold tabular-nums text-ink dark:text-white">
                Rp 4.320.000
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent-dark">
                <i className="fa-solid fa-arrow-trend-up" aria-hidden="true" />
                +12,4%
              </span>
            </div>
          </div>

          <div data-depth="46" className="absolute -right-1 top-1/3 hidden sm:block sm:-right-4">
            <div
              className="animate-floaty-slow rounded-2xl border border-line bg-surface/95 p-3.5 shadow-lift backdrop-blur dark:border-line-dark dark:bg-surface-dark/95"
              style={{ animationDelay: "-3s" }}
            >
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-faint">
                <i className="fa-solid fa-boxes-stacked text-warning" aria-hidden="true" />
                Stok menipis
              </p>
              <div className="mt-2 space-y-1.5">
                {STOK_MENIPIS.map((s) => (
                  <div key={s.nama} className="flex items-center justify-between gap-4 text-[11px]">
                    <span className="text-ink-soft dark:text-slate-300">{s.nama}</span>
                    <span className="font-data font-semibold text-warning">{s.sisa}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div data-depth="22" className="absolute -bottom-1 left-4 sm:bottom-2 sm:left-8">
            <div
              className="animate-floaty rounded-2xl border border-line bg-surface/95 p-3.5 shadow-lift backdrop-blur dark:border-line-dark dark:bg-surface-dark/95"
              style={{ animationDelay: "-4.4s" }}
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-ink-faint">Omzet 7 hari</p>
              <div className="mt-2 flex h-12 items-end gap-1.5">
                {[38, 52, 44, 66, 58, 82, 96].map((h, i) => (
                  <span key={i} className="w-2.5 rounded-t-[3px] bg-primary" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>

          <div data-depth="54" className="absolute right-6 top-2 hidden sm:block">
            <span
              className="animate-floaty relative flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-sm"
              style={{ animationDelay: "-2s" }}
            >
              <i className="fa-solid fa-cart-shopping text-sm" aria-hidden="true" />
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-surface px-1 text-[10px] font-bold text-primary shadow-soft dark:bg-surface-dark">
                12
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
