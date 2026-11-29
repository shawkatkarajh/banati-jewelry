import { getDictionary, type Locale } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/settings";
import { InstagramIcon } from "./icons";
import Reveal from "./motion/Reveal";

export default async function InstagramCTA({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const { instagram } = await getSiteSettings();
  return (
    <section className="container-page py-16 md:py-24">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-rose-light via-cream to-gold-light/60 px-6 py-14 text-center shadow-soft sm:px-12">
          <div className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full border border-gold/30" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-20 -start-10 h-64 w-64 rounded-full border border-rose/30" aria-hidden="true" />
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/70 text-rose-dark shadow-soft">
            <InstagramIcon className="h-7 w-7" />
          </span>
          <p className="eyebrow mt-6">{dict.instagram.eyebrow}</p>
          <h2 className="mt-2 font-heading text-3xl text-charcoal sm:text-4xl">{dict.instagram.title}</h2>
          <p className="mx-auto mt-3 max-w-md text-charcoal-soft">{dict.instagram.text}</p>
          <a href={instagram.url} target="_blank" rel="noopener noreferrer" className="btn btn-dark mt-8">
            <InstagramIcon className="h-4 w-4" />
            {/* Keep the @handle left-to-right inside Arabic text */}
            <span>
              {dict.instagram.cta.split("{handle}").map((part, i) => (
                <span key={i}>
                  {i > 0 && <bdi dir="ltr">{instagram.handle}</bdi>}
                  {part}
                </span>
              ))}
            </span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}
