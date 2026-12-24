"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Silky page-enter transition on every route change in Next.js App Router.
 * Uses GPU-composited opacity, transform, and subtle blur settle.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.994, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{
        duration: 0.48,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="will-change-[transform,opacity,filter]"
    >
      {children}
    </motion.div>
  );
}
