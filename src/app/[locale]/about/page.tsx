import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FounderSignature from "@/components/FounderSignature";
import InstagramCTA from "@/components/InstagramCTA";
import SectionHeading from "@/components/SectionHeading";
import { ArrowIcon } from "@/components/icons";
import FadeImage from "@/components/motion/FadeImage";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { shop } from "@/config/shop";
import { getDictionary, href, isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return buildMetadata(locale, { title: dict.nav.about, description: dict.about.story[0], path: "about" });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <section className="container-page py-12 md:py-20">
        <Reveal>
          <SectionHeading as="h1" eyebrow={dict.about.eyebrow} title={dict.about.title} />
        </Reveal>

        <div className="mt-14 grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-[#F3ECE4] shadow-soft">
              <FadeImage src={shop.aboutImage} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          </Reveal>
          <div>
            <Reveal delay={0.12}>
              <div className="space-y-5 text-lg leading-relaxed text-charcoal-soft">
                {dict.about.story.map((paragraph, i) => (
                  <p key={i} className={i === 0 ? "font-heading text-2xl leading-snug text-charcoal" : ""}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>
            {/* Handwritten signature, "written" as it scrolls into view */}
            <FounderSignature locale={locale} variant="light" size="md" showLabel className="mt-8" delay={0.2} />
          </div>
        </div>
      </section>

      <section className="bg-white/50 py-16 md:py-24">
        <div className="container-page">
          <Reveal>
            <SectionHeading title={dict.about.valuesTitle} />
          </Reveal>
          <Stagger as="ul" className="mt-12 grid gap-5 md:grid-cols-3">
            {dict.about.values.map((value, i) => (
              <StaggerItem as="li" key={value.title} className="h-full">
                <div className="h-full rounded-3xl border border-gold/20 bg-cream p-8 text-center shadow-soft">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold-light/60 font-heading text-xl text-gold-dark">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 font-heading text-2xl text-charcoal">{value.title}</h3>
                  <p className="mt-3 text-charcoal-soft">{value.text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-12 text-center">
            <Link href={href(locale, "contact")} className="btn btn-dark">
              {dict.about.visitCta}
              <ArrowIcon />
            </Link>
          </Reveal>
        </div>
      </section>

      <InstagramCTA locale={locale} />
    </>
  );
}
