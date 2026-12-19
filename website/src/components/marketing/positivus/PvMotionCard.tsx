"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

interface PvMotionCardProps {
  children: ReactNode;
  className?: string;
  /** Jeda stagger dalam milidetik. */
  delay?: number;
  /** Naik saat hover (px). Set 0 untuk menonaktifkan. */
  lift?: number;
  /** Tampilkan bayangan offset ala Positivus saat hover. */
  shadow?: boolean;
}

const easeOut = [0.22, 1, 0.36, 1] as const;

/** Kartu dengan reveal saat masuk viewport, lift + shadow saat hover. */
export default function PvMotionCard({
  children,
  className = "",
  delay = 0,
  lift = 8,
  shadow = true,
}: PvMotionCardProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      data-pv-reveal=""
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, delay: delay / 1000, ease: easeOut }}
      whileHover={
        reduce || lift === 0
          ? undefined
          : {
              y: -lift,
              boxShadow: shadow ? "0 12px 0 0 #191A23" : undefined,
              transition: { duration: 0.24, ease: easeOut },
            }
      }
    >
      {children}
    </motion.div>
  );
}
