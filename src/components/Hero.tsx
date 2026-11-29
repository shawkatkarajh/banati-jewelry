"use client";

import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { EASE } from "@/lib/motion";
import FounderSignature from "./FounderSignature";
import { ArrowIcon, WhatsAppIcon } from "./icons";

type Props = {
  locale: Locale;
  image: string;
  logo: string;
  logoAlt: string;
  title: string;
  tagline: string;
  browseHref: string;
  browseLabel: string;
  whatsappHref: string;
  whatsappLabel: string;
};

const intro: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15, delayChildren: 0.1 } },
};
const logoIn: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.9, ease: EASE } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

export default function Hero(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [parallax, setParallax] = useState(false);

  // Parallax only on desktop-sized screens and when motion is allowed
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setParallax(mq.matches && !reduceMotion);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [reduceMotion]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.05, 1]);

  return (
    <section className="px-3 pb-4 sm:px-5">
      <div
        ref={ref}
        className="relative isolate flex min-h-[calc(100svh-5rem)] items-center justify-center overflow-hidden rounded-[2rem] md:min-h-[640px]"
      >
        <motion.div className="absolute inset-0 -z-20" style={parallax ? { y, scale } : undefined}>
          <Image src={props.image} alt="" fill priority sizes="100vw" className="object-cover" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-charcoal/40 via-charcoal/55 to-charcoal/80" />

        <motion.div className="px-6 py-20 text-center" variants={intro} initial="hidden" animate="show">
          <motion.div data-motion="" variants={logoIn}>
            <Image
              src={props.logo}
              alt={props.logoAlt}
              width={256}
              height={256}
              priority
              className="mx-auto h-24 w-24 rounded-full object-cover shadow-[0_0_0_1px_rgba(201,169,110,0.8),0_0_0_6px_rgba(255,255,255,0.12),0_16px_40px_rgba(0,0,0,0.35)] sm:h-32 sm:w-32"
            />
          </motion.div>
          <motion.h1
            data-motion=""
            variants={rise}
            className="mt-6 font-heading text-4xl text-cream drop-shadow sm:text-5xl md:text-6xl"
          >
            {props.title}
          </motion.h1>
          {/* Handwritten founder signature: starts writing 0.4s after the title appears
              (the title starts at about 0.25s in the intro sequence) */}
          <FounderSignature
            locale={props.locale}
            variant="onDark"
            size="lg"
            showLabel={false}
            align="center"
            delay={0.65}
            className="mt-4"
          />
          <motion.p
            data-motion=""
            variants={rise}
            className="mx-auto mt-5 max-w-md font-heading text-xl italic text-cream/90 drop-shadow rtl:not-italic sm:text-2xl"
          >
            {props.tagline}
          </motion.p>
          <motion.div
            data-motion=""
            variants={rise}
            className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
          >
            <Link href={props.browseHref} className="btn btn-light">
              {props.browseLabel}
              <ArrowIcon />
            </Link>
            <a href={props.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
              <WhatsAppIcon className="h-4 w-4" />
              {props.whatsappLabel}
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
