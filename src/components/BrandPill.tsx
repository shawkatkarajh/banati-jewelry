import Image from "next/image";
import { shop } from "@/config/shop";

type Size = "sm" | "md" | "lg";
type Theme = "light" | "dark";

type Props = {
  size?: Size;
  theme?: Theme;
  title: string;
  subtitle: string;
  /** Alt text for the logo (from the locale files) */
  logoAlt: string;
  /** Override the logo diameter for size "sm", e.g. 44 in the footer */
  logoPx?: 40 | 44;
  /** Hide the subtitle on very narrow phones (under 380px) */
  hideSubtitleOnNarrow?: boolean;
  priority?: boolean;
  className?: string;
};

/*
 * The one way the Banati logo appears on the site (except the hero circle):
 * a circular logo inside a rounded pill with the name next to it.
 * Padding uses logical properties (ps/pe), so it mirrors automatically in RTL.
 */
const themes: Record<Theme, { pill: string; title: string; subtitle: string }> = {
  light: {
    pill: "bg-white shadow-[0_4px_14px_rgba(43,36,34,0.08)]",
    title: "text-[#2B2422]",
    subtitle: "text-[#A8657A]",
  },
  dark: {
    pill: "bg-[#2E2826]",
    title: "text-white",
    subtitle: "text-[#D79AAA]",
  },
};

const sizes: Record<Size, { pill: string; logo: string; ring: boolean; title: string; subtitle: string; px: number }> = {
  sm: {
    pill: "gap-[10px] py-[5px] ps-[5px] pe-[18px]",
    logo: "h-10 w-10",
    ring: false,
    title: "text-[17px]",
    subtitle: "text-[10px]",
    px: 40,
  },
  md: {
    pill: "gap-3 py-2 ps-2 pe-6 sm:gap-4 sm:pe-[30px]",
    logo: "h-14 w-14 sm:h-[72px] sm:w-[72px]",
    ring: true,
    title: "text-[20px] italic rtl:not-italic sm:text-[24px]",
    subtitle: "text-[10px] font-medium uppercase tracking-[2px] rtl:text-[11px] rtl:tracking-normal",
    px: 72,
  },
  lg: {
    pill: "gap-4 py-2.5 ps-2.5 pe-8",
    logo: "h-20 w-20 sm:h-24 sm:w-24",
    ring: true,
    title: "text-[24px] sm:text-[28px]",
    subtitle: "text-xs",
    px: 96,
  },
};

export default function BrandPill({
  size = "sm",
  theme = "light",
  title,
  subtitle,
  logoAlt,
  logoPx,
  hideSubtitleOnNarrow = false,
  priority = false,
  className = "",
}: Props) {
  const s = sizes[size];
  const t = themes[theme];
  const logoClass = size === "sm" && logoPx === 44 ? "h-11 w-11" : s.logo;

  return (
    <span className={`inline-flex max-w-full items-center rounded-full ${s.pill} ${t.pill} ${className}`}>
      <Image
        src={shop.logo}
        alt={logoAlt}
        width={(logoPx ?? s.px) * 2}
        height={(logoPx ?? s.px) * 2}
        priority={priority}
        className={`shrink-0 rounded-full object-cover ${logoClass} ${
          s.ring ? "shadow-[0_0_0_1px_rgba(201,169,110,0.7)]" : ""
        }`}
      />
      <span className="flex min-w-0 flex-col">
        <span className={`truncate font-heading leading-[1.1] ${s.title} ${t.title}`}>{title}</span>
        <span
          className={`mt-0.5 truncate font-body leading-tight ${s.subtitle} ${t.subtitle} ${
            hideSubtitleOnNarrow ? "max-[379px]:hidden" : ""
          }`}
        >
          {subtitle}
        </span>
      </span>
    </span>
  );
}
