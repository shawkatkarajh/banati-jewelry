import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import SectionHeading from "@/components/SectionHeading";
import { InstagramIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import OpenStatus from "@/components/OpenStatus";
import OpeningHoursTable from "@/components/OpeningHoursTable";
import { getDictionary, isLocale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/metadata";
import { getSiteSettings } from "@/lib/settings";
import { buildGeneralWhatsAppLink } from "@/lib/whatsapp";

type Props = { params: Promise<{ locale: string }> };

export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  const settings = await getSiteSettings();
  return buildMetadata(locale, {
    title: dict.nav.contact,
    description: `${dict.contact.intro} ${settings.address[locale]}`,
    path: "contact",
  });
}

function Card({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="h-full rounded-3xl border border-gold/20 bg-white/60 p-6 shadow-soft sm:p-7">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-light text-rose-dark">{icon}</span>
      <h2 className="mt-4 font-heading text-xl text-charcoal">{title}</h2>
      <div className="mt-2 text-charcoal-soft">{children}</div>
    </div>
  );
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const settings = await getSiteSettings();
  const mainWhatsapp = settings.phones.find((p) => p.whatsapp) ?? settings.phones[0];

  return (
    <section className="container-page py-12 md:py-20">
      <Reveal>
        <SectionHeading as="h1" eyebrow={dict.contact.eyebrow} title={dict.contact.title}>
          <p>{dict.contact.intro}</p>
        </SectionHeading>
      </Reveal>

      <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StaggerItem className="h-full">
          <Card icon={<MapPinIcon />} title={dict.contact.visitTitle}>
            <address className="not-italic">{settings.address[locale]}</address>
            <OpenStatus locale={locale} className="mt-3" />
            <a href={settings.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-medium text-gold-dark underline-offset-4 hover:underline">
              {dict.common.directions}
            </a>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card icon={<PhoneIcon />} title={dict.contact.callTitle}>
            <ul className="space-y-2">
              {settings.phones.map((phone) => (
                <li key={phone.tel}>
                  <a href={`tel:${phone.tel}`} className="text-lg text-charcoal transition-colors hover:text-gold-dark" dir="ltr">
                    {phone.display}
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card icon={<WhatsAppIcon />} title={dict.contact.whatsappTitle}>
            <p>{dict.contact.whatsappText}</p>
            <p className="mt-1 text-sm" dir="ltr">
              {mainWhatsapp.display}
            </p>
            <a
              href={buildGeneralWhatsAppLink(locale, settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-dark mt-4 !px-4 !py-2.5"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {dict.contact.whatsappCta}
            </a>
          </Card>
        </StaggerItem>

        <StaggerItem className="h-full">
          <Card icon={<InstagramIcon />} title={dict.contact.instagramTitle}>
            <p>{dict.contact.instagramText}</p>
            <a
              href={settings.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block font-medium text-gold-dark underline-offset-4 hover:underline"
              dir="ltr"
            >
              {settings.instagram.handle}
            </a>
          </Card>
        </StaggerItem>
      </Stagger>

      {/* Weekly opening hours, today highlighted */}
      <Reveal className="mx-auto mt-10 max-w-xl">
        <div className="rounded-3xl border border-gold/20 bg-white/60 p-6 shadow-soft sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-xl text-charcoal">{dict.hours.title}</h2>
            <OpenStatus locale={locale} variant="chip" />
          </div>
          <div className="mt-4">
            <OpeningHoursTable locale={locale} />
          </div>
        </div>
      </Reveal>

      <Reveal className="mt-10">
        <div className="overflow-hidden rounded-[2rem] border border-gold/20 bg-cream-dark shadow-soft">
          <iframe
            src={settings.mapEmbedUrl}
            title={dict.contact.mapTitle}
            className="block h-[360px] w-full md:h-[460px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </Reveal>
    </section>
  );
}
