import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CategoryCard from "@/components/CategoryCard";
import Hero from "@/components/Hero";
import InstagramCTA from "@/components/InstagramCTA";
import ProductCard from "@/components/ProductCard";
import SectionHeading from "@/components/SectionHeading";
import { ArrowIcon } from "@/components/icons";
import FadeImage from "@/components/motion/FadeImage";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { shop } from "@/config/shop";
import { getDictionary, href, isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/metadata";
import { categoryTitles, getCategories, getFeaturedProducts } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { buildGeneralWhatsAppLink } from "@/lib/whatsapp";

type Props = { params: Promise<{ locale: string }> };

// Refreshes from Sanity at most every 60s (and instantly via /api/revalidate)
export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? buildMetadata(locale) : {};
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const [featured, categories, settings] = await Promise.all([getFeaturedProducts(), getCategories(), getSiteSettings()]);
  const labels = categoryTitles(categories, locale);
  const ouncesImage = categories.find((c) => c.slug === "ounces")?.image ?? shop.heroImage;

  return (
    <>
      <Hero
        locale={locale}
        image={shop.heroImage}
        logo={shop.logo}
        logoAlt={dict.brand.logoAlt}
        title={dict.brand.name}
        tagline={shop.tagline[locale]}
        browseHref={href(locale, "collection")}
        browseLabel={dict.home.browse}
        whatsappHref={buildGeneralWhatsAppLink(locale, settings.whatsappNumber)}
        whatsappLabel={dict.home.whatsapp}
      />

      {/* Categories */}
      <section className="container-page py-16 md:py-24">
        <Reveal>
          <SectionHeading eyebrow={dict.home.categoriesEyebrow} title={dict.home.categoriesTitle} />
        </Reveal>
        <Stagger as="ul" className="mt-12 flex flex-wrap justify-center gap-4 sm:gap-6">
          {categories.map((cat) => (
            // Flex instead of grid, so an incomplete last row is centered
            <StaggerItem
              as="li"
              key={cat.slug}
              className="w-[calc((100%-1rem)/2)] sm:w-[calc((100%-1.5rem)/2)] md:w-[calc((100%-3rem)/3)] lg:w-[calc((100%-4.5rem)/4)]"
            >
              <CategoryCard slug={cat.slug} image={cat.image} label={cat.title[locale]} locale={locale} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Featured */}
      <section className="bg-white/50 py-16 md:py-24">
        <div className="container-page">
          <Reveal>
            <SectionHeading eyebrow={dict.home.featuredEyebrow} title={dict.home.featuredTitle} />
          </Reveal>
          <Stagger as="ul" className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
            {featured.map((product) => (
              <StaggerItem as="li" key={product.id}>
                <ProductCard product={product} locale={locale} categoryLabel={labels[product.category] ?? ""} />
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-12 text-center">
            <Link href={href(locale, "collection")} className="btn btn-outline">
              {dict.home.viewAll}
              <ArrowIcon />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Gold investment */}
      <section className="container-page pt-16 md:pt-24">
        <Reveal>
          <div className="grid overflow-hidden rounded-[2rem] bg-charcoal text-cream shadow-lift md:grid-cols-2">
            <div className="relative aspect-[16/10] bg-[#F3ECE4] md:aspect-auto md:min-h-[380px]">
              <FadeImage src={ouncesImage} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
              <p className="eyebrow !text-gold">{dict.home.investEyebrow}</p>
              <h2 className="mt-3 font-heading text-3xl leading-tight sm:text-4xl">{dict.home.investTitle}</h2>
              <p className="mt-4 text-lg text-cream/75">{dict.home.investText}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`${href(locale, "collection")}?category=ounces`} className="btn btn-gold">
                  {dict.home.investCta}
                  <ArrowIcon />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <InstagramCTA locale={locale} />
    </>
  );
}
