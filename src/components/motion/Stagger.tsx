"use client";

import { motion, type Variants } from "motion/react";
import { Children, type ReactNode } from "react";
import { EASE } from "@/lib/motion";

/** 80ms between items, but the whole list is in within about a second however long it is. */
const container = (count: number): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: Math.min(0.08, 1 / Math.max(count, 1)) } },
});

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

/** A grid or list whose <StaggerItem> children appear one after another when it scrolls into view. */
export function Stagger({
  children,
  className,
  as = "div",
  amount = 0.15,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul";
  amount?: number;
}) {
  const Comp = as === "ul" ? motion.ul : motion.div;
  return (
    <Comp
      className={className}
      variants={container(Children.count(children))}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li";
}) {
  const Comp = as === "li" ? motion.li : motion.div;
  return (
    <Comp data-motion="" className={className} variants={item}>
      {children}
    </Comp>
  );
}
