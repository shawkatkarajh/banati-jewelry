import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductGallery from "@/components/ProductGallery";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { BackArrowIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { format, getDictionary, href, isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/metadata";
import { categoryTitles, getCategories, getProduct, getProductSlugs, getRelatedProducts } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import LikeButton from "@/components/LikeButton";
import TrackProductView from "@/components/analytics/TrackProductView";

const OG_SIZE = { width: 1200, height: 630 };
import { buildProductWhatsAppLink } from "@/lib/whatsapp";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Known pieces are pre-built; pieces added later in the Studio render on first visit.
export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  return (await getProductSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const product = await getProduct(slug);
  if (!product) return {};
  const dict = getDictionary(locale);
  // Short description (first sentence, max ~140 chars) followed by the karat
  const text = product.description[locale] || product.name[locale];
  const firstSentence = text.split(/(?<=[.!؟?])\s/)[0];
  const short = firstSentence.length > 140 ? `${firstSentence.slice(0, 137).trimEnd()}…` : firstSentence;
  return buildMetadata(locale, {
    fullTitle: `${product.name[locale]} | ${dict.brand.name}`,
    description: `${short} · ${format(dict.product.askKarat, { karat: product.karat })}`,
    path: `collection/${product.id}`,
    // 1200×630 JPG cropped by the Netlify Image CDN from the first photo
    image: product.ogImage ?? product.images[0],
    imageSize: product.ogImage ? OG_SIZE : undefined,
    imageAlt: product.name[locale],
  });
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const product = await getProduct(slug);
  if (!product) notFound();
  const dict = getDictionary(locale);
  const [related, categories, settings] = await Promise.all([getRelatedProducts(product), getCategories(), getSiteSettings()]);
  const labels = categoryTitles(categories, locale);
  const name = product.name[locale];
  const askLink = buildProductWhatsAppLink(product, locale, settings.whatsappNumber);
  const mainPhone = settings.phones[0];

  return (
    <>
      <TrackProductView productId={product.dbId} />
      <section className="container-page py-8 md:py-14">
        <Link
          href={href(locale, "collection")}
          className="inline-flex items-center gap-2 text-sm text-charcoal-soft transition-colors hover:text-charcoal"
        >
          <BackArrowIcon />
          {dict.product.back}
        </Link>

        <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
          <ProductGallery images={product.images} alt={name} thumbLabel={dict.product.image} />

          <div className="md:pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`${href(locale, "collection")}?category=${encodeURIComponent(product.category)}`}
                className="eyebrow transition-colors hover:text-rose"
              >
                {labels[product.category]}
              </Link>
              {product.isNew && (
                <span className="rounded-full bg-rose-dark px-2.5 py-0.5 text-xs font-semibold text-white">{dict.product.new}</span>
              )}
            </div>
            <div className="mt-3 flex items-start justify-between gap-4">
              <h1 className="font-heading text-3xl leading-tight text-charcoal sm:text-4xl md:text-5xl">{name}</h1>
              <LikeButton productId={product.dbId} initialCount={product.likes} locale={locale} size="lg" />
            </div>
            <span className="mt-6 block h-px w-14 bg-gold" aria-hidden="true" />

            {product.description[locale] && (
              <p className="mt-6 text-lg leading-relaxed text-charcoal-soft">{product.description[locale]}</p>
            )}

            <dl className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-gold/25 bg-white/60 p-4">
                <dt className="text-xs text-charcoal-soft">{dict.product.karat}</dt>
                <dd className="mt-1 font-heading text-2xl text-gold-dark" dir="ltr">
                  {product.karat}
                </dd>
              </div>
              {product.weight ? (
                <div className="rounded-2xl border border-gold/25 bg-white/60 p-4">
                  <dt className="text-xs text-charcoal-soft">{dict.product.weight}</dt>
                  <dd className="mt-1 font-heading text-2xl text-gold-dark">{format(dict.product.grams, { n: product.weight })}</dd>
                </div>
              ) : (
                <div className="rounded-2xl border border-gold/25 bg-white/60 p-4">
                  <dt className="text-xs text-charcoal-soft">{dict.product.category}</dt>
                  <dd className="mt-1.5 text-sm text-charcoal">{labels[product.category]}</dd>
                </div>
              )}
            </dl>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={askLink} target="_blank" rel="noopener noreferrer" data-product-id={product.dbId} className="btn btn-dark flex-1 !py-4">
                <WhatsAppIcon />
                {dict.product.ask}
              </a>
              {mainPhone && (
                <a href={`tel:${mainPhone.tel}`} className="btn btn-outline !py-4">
                  <PhoneIcon className="h-4 w-4" />
                  {dict.common.call}
                </a>
              )}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-charcoal-soft/80">{dict.product.note}</p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-white/50 py-16 md:py-20">
          <div className="container-page">
            <Reveal>
              <h2 className="text-center font-heading text-3xl text-charcoal">{dict.product.related}</h2>
            </Reveal>
            <Stagger as="ul" className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {related.map((p) => (
                <StaggerItem as="li" key={p.id}>
                  <ProductCard product={p} locale={locale} categoryLabel={labels[p.category] ?? ""} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}
    </>
  );
}
