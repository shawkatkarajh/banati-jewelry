"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { EASE } from "@/lib/motion";

// True once the app has hydrated. The very first page load is NOT animated, so the
// server-rendered HTML is fully visible straight away (no hidden content before JS runs).
let hydrated = false;

/** Page transition: each new page fades and rises in softly. */
export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isFirstLoad] = useState(() => !hydrated);

  useEffect(() => {
    hydrated = true;
  }, []);

  return (
    <motion.div
      // Keyed by path, so moving between two pieces (same route, different slug) also transitions.
      key={pathname}
      initial={isFirstLoad ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
