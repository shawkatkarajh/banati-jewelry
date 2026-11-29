"use client";

import Link from "next/link";
import { format, getDictionary, href, type Locale } from "@/lib/i18n";
import type { Product } from "@/lib/products";
import { buildProductWhatsAppLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";
import LikeButton from "./LikeButton";
import FadeImage from "./motion/FadeImage";
import { useSettings } from "./SettingsProvider";

/*
 * The photo and name link to the piece's page; a small WhatsApp button in the photo's
 * corner asks about the piece directly (message includes a link to its page).
 * They are siblings, because a link can't contain another link.
 *
 * Hover: the card lifts 4px and a soft shadow fades in (an opacity change on a shadow
 * layer, so only transform and opacity animate), and the photo zooms to 1.04.
 */
export default function ProductCard({
  product,
  locale,
  categoryLabel,
}: {
  product: Product;
  locale: Locale;
  categoryLabel: string;
}) {
  const dict = getDictionary(locale);
  const { whatsappNumber } = useSettings();
  const name = product.name[locale];

  return (
    <div className="group relative transition-transform duration-500 ease-out hover:-translate-y-1 motion-reduce:transform-none">
      <Link href={href(locale, `collection/${product.id}`)} className="group/link block focus-visible:outline-none">
        <div className="relative">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-3xl opacity-0 shadow-lift transition-opacity duration-500 group-hover:opacity-100"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#F3ECE4] shadow-soft group-focus-visible/link:ring-2 group-focus-visible/link:ring-gold">
            <FadeImage
              src={product.images[0]}
              alt={name}
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 50vw"
              className="object-cover group-hover:scale-[1.04] motion-reduce:!scale-100"
            />
            <span
              className="absolute start-3 top-3 rounded-full bg-cream/90 px-2.5 py-1 text-[0.7rem] font-medium text-charcoal"
              dir="ltr"
            >
              {product.karat}
            </span>
            {product.isNew && (
              <span className="absolute end-3 top-3 rounded-full bg-rose-dark px-2.5 py-1 text-[0.7rem] font-semibold text-white shadow-soft">
                {dict.product.new}
              </span>
            )}
          </div>
        </div>
        <div className="px-1 pt-3.5">
          <p className="text-[0.7rem] text-rose-dark">{categoryLabel}</p>
          <h3 className="mt-0.5 font-heading text-base leading-snug text-charcoal transition-colors group-hover:text-gold-dark sm:text-lg">
            {name}
          </h3>
        </div>
      </Link>

      {/* Overlay with the photo's 4:5 shape, so the button sits in the photo's bottom corner */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/5]" data-product-id={product.dbId}>
        <LikeButton
          productId={product.dbId}
          initialCount={product.likes}
          locale={locale}
          className="pointer-events-auto absolute bottom-2.5 start-2.5"
        />
        <a
          href={buildProductWhatsAppLink(product, locale, whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={format(dict.product.askAria, { name })}
          title={format(dict.product.askAria, { name })}
          className="pointer-events-auto absolute bottom-2.5 end-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-cream/95 text-[#1DA851] shadow-soft transition-transform duration-300 hover:scale-105 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold motion-reduce:!scale-100"
        >
          <WhatsAppIcon className="h-5 w-5" />
        </a>
      </div>
    </div>
  );
}
