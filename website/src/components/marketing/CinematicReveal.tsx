"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

export type VarianSinematik = "up" | "left" | "right" | "zoom" | "fade";

interface CinematicRevealProps {
  children: ReactNode;
  className?: string;
  /** Jeda animasi dalam milidetik — dipakai untuk efek stagger. */
  delay?: number;
  /** Arah gerak masuk elemen. */
  variant?: VarianSinematik;
  /** Besaran geser parallax saat halaman di-scroll (px). Negatif = arah berlawanan. */
  parallax?: number;
}

const kecepatanParallax = new Map<HTMLElement, number>();
let frameParallax = 0;

function sapuParallax() {
  frameParallax = 0;
  const tinggiLayar = window.innerHeight;
  kecepatanParallax.forEach((kecepatan, el) => {
    const kotak = el.getBoundingClientRect();
    if (kotak.bottom < -160 || kotak.top > tinggiLayar + 160) return;
    const progres = (kotak.top + kotak.height / 2 - tinggiLayar / 2) / tinggiLayar;
    el.style.setProperty("--cine-shift", `${(progres * kecepatan).toFixed(2)}px`);
  });
}

function jadwalkanSapu() {
  if (frameParallax) return;
  frameParallax = requestAnimationFrame(sapuParallax);
}

function daftarkanParallax(el: HTMLElement, kecepatan: number) {
  kecepatanParallax.set(el, kecepatan);
  if (kecepatanParallax.size === 1) {
    window.addEventListener("scroll", jadwalkanSapu, { passive: true });
    window.addEventListener("resize", jadwalkanSapu, { passive: true });
  }
  sapuParallax();
  return () => {
    kecepatanParallax.delete(el);
    el.style.removeProperty("--cine-shift");
    if (kecepatanParallax.size === 0) {
      window.removeEventListener("scroll", jadwalkanSapu);
      window.removeEventListener("resize", jadwalkanSapu);
    }
  };
}

function gunakanParallax(ref: RefObject<HTMLDivElement | null>, kecepatan: number) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !kecepatan) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return daftarkanParallax(el, kecepatan);
  }, [ref, kecepatan]);
}

interface ParallaxProps {
  children?: ReactNode;
  className?: string;
  speed?: number;
  dekoratif?: boolean;
}

/** Pembungkus parallax ringan dengan satu listener scroll bersama. */
export function Parallax({ children, className = "", speed = 16, dekoratif = false }: ParallaxProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  gunakanParallax(ref, speed);

  return (
    <div ref={ref} className={`cine-parallax ${className}`} aria-hidden={dekoratif || undefined}>
      {children}
    </div>
  );
}

/**
 * Reveal sinematik: fade + blur + gerak masuk yang bisa dikombinasikan
 * dengan parallax scroll. Delay per item menghasilkan efek stagger.
 */
export default function CinematicReveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
  parallax = 0,
}: CinematicRevealProps) {
  const luarRef = useRef<HTMLDivElement | null>(null);
  const dalamRef = useRef<HTMLDivElement | null>(null);
  const [terlihat, setTerlihat] = useState(false);

  gunakanParallax(luarRef, parallax);

  useEffect(() => {
    const el = dalamRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setTerlihat(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setTerlihat(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={luarRef} className={className || undefined}>
      <div
        ref={dalamRef}
        data-cine={variant}
        className={`cine-reveal h-full ${terlihat ? "is-visible" : ""}`}
        style={{ "--cine-delay": `${delay}ms` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
