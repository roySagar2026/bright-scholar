import { Mail, MapPin, Navigation, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import type { ContactSectionData } from "@/lib/blocks/registry";
import { publicEnv } from "@/lib/env.public";
import { toTelDigits } from "@/lib/site/format";
import { directionsUrl, extractMapEmbedUrl } from "@/lib/site/map-url";
import { getSiteSettings } from "@/lib/site/settings";
import { SectionHeading } from "./section-heading";

export async function ContactSectionBlock({ data }: { data: ContactSectionData }) {
  const settings = await getSiteSettings();
  const mapUrl = settings.mapEmbedUrl ? extractMapEmbedUrl(settings.mapEmbedUrl) : null;
  const phone = settings.phones[0];
  const email = settings.emails[0];

  return (
    <section className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          <Reveal className="h-full lg:order-2">
            <ContactForm
              title={data.formTitle}
              siteKey={publicEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
              successMessage={data.successMessage}
            />
          </Reveal>

          <Reveal delay={0.1} className="h-full lg:order-1">
            <div className="flex h-full min-h-[28rem] flex-col overflow-hidden rounded-3xl border bg-card shadow-soft">
              <div className="relative min-h-72 flex-1 bg-secondary">
                {mapUrl ? (
                  <iframe
                    src={mapUrl}
                    title={`Map showing the location of ${settings.schoolName}`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="absolute inset-0 size-full border-0"
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center p-6 text-center text-primary">
                    <div className="space-y-3">
                      <Icon icon={MapPin} className="mx-auto size-16" />
                      <p className="font-display text-xl font-bold">Find us on the map</p>
                      {settings.address && <p>{settings.address}</p>}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3 border-t p-5">
                {settings.address && (
                  <p className="flex items-start gap-2.5">
                    <Icon icon={MapPin} className="mt-0.5 text-teal" />
                    <span>{settings.address}</span>
                  </p>
                )}
                {phone && (
                  <p className="flex items-center gap-2.5">
                    <Icon icon={Phone} className="text-teal" />
                    <a
                      href={`tel:${toTelDigits(phone)}`}
                      className="inline-flex min-h-11 items-center hover:underline"
                    >
                      {phone}
                    </a>
                  </p>
                )}
                {email && (
                  <p className="flex items-center gap-2.5">
                    <Icon icon={Mail} className="text-teal" />
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex min-h-11 items-center break-all hover:underline"
                    >
                      {email}
                    </a>
                  </p>
                )}
                {settings.address && (
                  <Button asChild className="rounded-full bg-primary text-primary-foreground">
                    <a
                      href={directionsUrl(settings.address)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icon icon={Navigation} size="sm" /> Get directions
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
