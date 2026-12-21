import "server-only";
import { publicEnv } from "@/lib/env.public";
import { normalizePhone } from "@/lib/forms/phone";
import { absoluteUrl } from "@/lib/seo/urls";
import type { SiteSettings } from "@/lib/site/types";
import { type SchoolFacts, toE164 } from "./build";

/** One place that turns Site Settings into the business facts used everywhere. */
export function schoolFactsFrom(settings: SiteSettings, description: string | null): SchoolFacts {
  const siteUrl = publicEnv.NEXT_PUBLIC_SITE_URL;
  const quick = settings.quickContact;
  const countryCode = quick?.config.countryCode ?? "91";

  // The Quick Contact number wins, so the phone is identical on the buttons and in the markup.
  const telephone =
    toE164(countryCode, quick?.config.phoneNumber ?? "") ??
    (settings.phones[0] ? toE164(countryCode, settings.phones[0]) : null);

  const whatsappDigits = normalizePhone(quick?.config.whatsappNumber ?? "");
  const whatsappUrl =
    quick?.show.whatsapp !== false &&
    /^\d{10}$/.test(whatsappDigits) &&
    !/x/i.test(quick?.config.whatsappNumber ?? "")
      ? `https://wa.me/${countryCode.replace(/\D/g, "")}${whatsappDigits}`
      : null;

  const logo = settings.logoLight ?? settings.logoDark;

  return {
    schoolName: settings.schoolName,
    siteUrl,
    description,
    logoUrl: logo ? absoluteUrl(logo.url, siteUrl) : null,
    streetAddress: settings.address,
    locality: settings.addressLocality,
    region: settings.addressRegion,
    postalCode: settings.postalCode,
    telephone,
    email: quick?.config.schoolEmail ?? settings.emails[0] ?? null,
    whatsappUrl,
    sameAs: [...settings.socialLinks.map((link) => link.url), settings.googleBusinessUrl].filter(
      (url): url is string => Boolean(url),
    ),
    foundedYear: settings.foundedYear,
  };
}
