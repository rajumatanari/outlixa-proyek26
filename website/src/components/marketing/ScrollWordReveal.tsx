"use client";

import { Children, cloneElement, isValidElement, useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type TagHeading = "h1" | "h2";

interface ScrollWordRevealProps {
  as: TagHeading;
  children: ReactNode;
  className?: string;
}

function bungkusPerkata(children: ReactNode): ReactNode {
  return Children.map(children, (child) => {
    if (typeof child === "string") {
      return child.split(/(\s+)/).map((bagian, index) =>
        /^\s+$/.test(bagian) ? (
          bagian
        ) : (
          <span key={`${bagian}-${index}`} data-scroll-word="" className="inline-block">
            {bagian}
          </span>
        ),
      );
    }

    if (isValidElement<{ children?: ReactNode }>(child) && child.props.children !== undefined) {
      return cloneElement(child, { children: bungkusPerkata(child.props.children) });
    }

    return child;
  });
}

/** Judul marketing yang menampilkan kata satu per satu saat memasuki viewport. */
export default function ScrollWordReveal({ as: Heading, children, className }: ScrollWordRevealProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const words = heading.querySelectorAll<HTMLElement>("[data-scroll-word]");
    const context = gsap.context(() => {
      gsap.fromTo(
        words,
        { autoAlpha: 0, y: 22, filter: "blur(6px)" },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.7,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: {
            trigger: heading,
            start: "top 86%",
            once: true,
          },
        },
      );
    }, heading);

    return () => context.revert();
  }, []);

  return (
    <Heading ref={headingRef} className={className}>
      {bungkusPerkata(children)}
    </Heading>
  );
}
