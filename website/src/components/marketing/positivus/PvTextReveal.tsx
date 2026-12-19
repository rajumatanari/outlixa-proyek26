"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type TagName = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";

type SplitMode = "word" | "char";

interface PvTextRevealProps {
  as?: TagName;
  children: ReactNode;
  className?: string;
  /** Jeda animasi (detik). */
  delay?: number;
  /** Jeda antar kata/karakter (detik). */
  stagger?: number;
  /** Animasi langsung saat mount (hero), bukan menunggu scroll. */
  immediate?: boolean;
  /** Jarak naik awal dalam px. */
  distance?: number;
  /** Pecah animasi per kata (default) atau per karakter. */
  split?: SplitMode;
}

function teksDatar(children: ReactNode): string {
  return Children.toArray(children)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") return String(child);
      if (isValidElement<{ children?: ReactNode }>(child)) return teksDatar(child.props.children);
      return "";
    })
    .join("");
}

function bungkusPerkata(children: ReactNode, split: SplitMode): ReactNode {
  return Children.map(children, (child) => {
    if (typeof child === "string") {
      return child.split(/(\s+)/).map((bagian, index) => {
        if (/^\s+$/.test(bagian) || bagian === "") return bagian;

        if (split === "char") {
          return (
            <span key={`${bagian}-${index}`} className="pv-word">
              {Array.from(bagian).map((huruf, hurufIndex) => (
                <span key={hurufIndex} className="pv-char" aria-hidden="true">
                  {huruf}
                </span>
              ))}
            </span>
          );
        }

        return (
          <span key={`${bagian}-${index}`} className="pv-word">
            {bagian}
          </span>
        );
      });
    }

    if (isValidElement<{ children?: ReactNode }>(child) && child.props.children !== undefined) {
      return cloneElement(child, { children: bungkusPerkata(child.props.children, split) });
    }

    return child;
  });
}

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Reveal teks dengan GSAP (ScrollTrigger), per kata atau per karakter.
 * Mendukung elemen bersarang, mis. <span className="pv-highlight">kata</span>.
 */
export default function PvTextReveal({
  as: Tag = "div",
  children,
  className,
  delay = 0,
  stagger = 0.06,
  immediate = false,
  distance = 26,
  split = "word",
}: PvTextRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const perKarakter = split === "char";

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const targets = el.querySelectorAll<HTMLElement>(perKarakter ? ".pv-char" : ".pv-word");
    if (targets.length === 0) return;

    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(targets, { clearProps: "all" });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(
        targets,
        {
          autoAlpha: 0,
          y: distance,
          rotate: perKarakter ? 8 : 1.4,
          ...(perKarakter ? {} : { filter: "blur(6px)" }),
        },
        {
          autoAlpha: 1,
          y: 0,
          rotate: 0,
          ...(perKarakter ? {} : { filter: "blur(0px)", clearProps: "filter" }),
          duration: perKarakter ? 0.62 : 0.75,
          delay,
          stagger,
          ease: "power3.out",
          scrollTrigger: immediate
            ? undefined
            : {
                trigger: el,
                start: "top 88%",
                once: true,
              },
        }
      );
    }, el);

    return () => context.revert();
  }, [delay, distance, immediate, perKarakter, stagger]);

  const setRef = (node: HTMLElement | null) => {
    ref.current = node;
  };

  return (
    <Tag ref={setRef} className={className} aria-label={perKarakter ? teksDatar(children) : undefined}>
      {bungkusPerkata(children, split)}
    </Tag>
  );
}
