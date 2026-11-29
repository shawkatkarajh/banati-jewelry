"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { signatureArabic, signatureLatin } from "@/lib/fonts";
import { getDictionary, type Locale } from "@/lib/i18n";

type Props = {
  locale: Locale;
  variant?: "light" | "onDark";
  size?: "md" | "lg";
  showLabel?: boolean;
  align?: "start" | "center";
  /** Seconds to wait before the write-on reveal starts */
  delay?: number;
  className?: string;
};

/*
 * The clip-path box is larger than the text box (negative insets), so the script's long
 * strokes and tails are never cut off. The reveal only changes the inline-end inset:
 *   English: right inset 110% → -12%  (written left to right)
 *   Arabic:  left inset 110% → -12%   (written right to left)
 */
const OPEN = "inset(-30% -12% -60% -12%)";
const CLOSED_LTR = "inset(-30% 110% -60% -12%)";
const CLOSED_RTL = "inset(-30% -12% -60% 110%)";

const nameSize = {
  latin: { md: "text-[44px] sm:text-[56px]", lg: "text-[46px] sm:text-[64px]" },
  arabic: { md: "text-[44px]", lg: "text-[52px]" },
};

export default function FounderSignature({
  locale,
  variant = "light",
  size = "md",
  showLabel = true,
  align = "start",
  delay = 0,
  className = "",
}: Props) {
  const dict = getDictionary(locale);
  const reduceMotion = useReducedMotion();
  const isArabic = locale === "ar";
  const font = isArabic ? signatureArabic : signatureLatin;

  const nameColor = variant === "onDark" ? "text-white" : "text-[#2B2422]";
  const labelColor = variant === "onDark" ? "text-white/75" : "text-[#8A7A76]";
  const shadow = variant === "onDark" ? "[text-shadow:0_2px_12px_rgba(0,0,0,0.35)]" : "";

  // Reduced motion: a plain fade instead of the writing effect
  const nameVariants: Variants = {
    hidden: reduceMotion ? { opacity: 0 } : { clipPath: isArabic ? CLOSED_RTL : CLOSED_LTR },
    show: {
      ...(reduceMotion ? { opacity: 1 } : { clipPath: OPEN }),
      transition: { duration: reduceMotion ? 0.6 : 1.2, ease: [0.45, 0.05, 0.25, 1], delay },
    },
  };

  // The wrapper (never clipped) is what's watched for "in view": a fully clipped element
  // counts as invisible to the browser, so it would never trigger its own reveal.
  return (
    <motion.div
      // Independent of any parent animation sequence (e.g. the hero intro)
      inherit={false}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      className={`flex flex-col gap-[14px] ${align === "center" ? "items-center text-center" : "items-start text-start"} ${className}`}
    >
      <motion.span
        data-motion=""
        variants={nameVariants}
        className={`${font.className} ${nameSize[isArabic ? "arabic" : "latin"][size]} ${nameColor} ${shadow} block overflow-visible whitespace-nowrap pb-[6px] leading-[1.2]`}
        // The browser reads the name; the label below is visual detail
        lang={isArabic ? "ar" : "en"}
      >
        {dict.brand.owner}
      </motion.span>

      {showLabel && (
        <span
          className={`relative z-[1] ps-2 font-body font-semibold ${labelColor} ${
            isArabic ? "text-[13px] tracking-[1px]" : "text-[10px] uppercase tracking-[4px] sm:text-[11px]"
          }`}
        >
          {dict.brand.founderLabel}
        </span>
      )}
    </motion.div>
  );
}
