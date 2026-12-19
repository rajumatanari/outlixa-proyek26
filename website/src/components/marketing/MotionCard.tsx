"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";

interface MotionCardProps {
  children: ReactNode;
  className?: string;
  /** Jeda stagger dalam milidetik. */
  delay?: number;
}

const easeOut = [0.22, 1, 0.36, 1] as const;

/** Kartu marketing dengan reveal saat terlihat serta lift saat hover. */
export default function MotionCard({ children, className = "", delay = 0 }: MotionCardProps) {
  const [aktif, setAktif] = useState(false);

  useEffect(() => {
    setAktif(true);
  }, []);

  return (
    <motion.div
      className={className}
      initial={aktif ? { opacity: 0, y: 24, scale: 0.985 } : false}
      whileInView={aktif ? { opacity: 1, y: 0, scale: 1 } : undefined}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.58, delay: delay / 1000, ease: easeOut }}
      whileHover={{ y: -6, scale: 1.015, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.99 }}
    >
      {children}
    </motion.div>
  );
}
