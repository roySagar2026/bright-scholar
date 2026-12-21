import { normalizePhone } from "@/lib/forms/phone";

export type JsonLdNode = Record<string, unknown>;

export interface SchoolFacts {
  schoolName: string;
  siteUrl: string;
  description: string | null;
  logoUrl: string | null;
  streetAddress: string | null;
  locality: string | null;
  region: string | null;
  postalCode: string | null;
  /** International format, for example +919876543210. */
  telephone: string | null;
  email: string | null;
  whatsappUrl: string | null;
  sameAs: string[];
  foundedYear: number | null;
}

const base = (siteUrl: string) => siteUrl.replace(/\/$/, "");

/** Removes empty values (undefined, null, "", empty arrays/objects) so the output only holds real facts. */
export function compact<T>(value: T): T | undefined {
  if (Array.isArray(value)) {
    const items = value.map((item) => compact(item)).filter((item) => item !== undefined);
    return (items.length > 0 ? items : undefined) as T | undefined;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => [key, compact(item)] as const)
      .filter(([, item]) => item !== undefined);
    return (entries.length > 0 ? Object.fromEntries(entries) : undefined) as T | undefined;
  }
  if (value === null || value === undefined || value === "") return undefined;
  return value;
}

const node = (value: JsonLdNode): JsonLdNode => compact(value) ?? {};

/** "+91", "9876543210" becomes "+919876543210". Placeholders and invalid numbers become null. */
export function toE164(countryCode: string, input: string): string | null {
  if (/x/i.test(input)) return null;
  const national = normalizePhone(input);
  const code = countryCode.replace(/\D/g, "") || "91";
  return /^\d{10}$/.test(national) ? `+${code}${national}` : null;
}

export const schoolId = (siteUrl: string) => `${base(siteUrl)}/#school`;
export const websiteId = (siteUrl: string) => `${base(siteUrl)}/#website`;

export function buildSchoolNode(facts: SchoolFacts): JsonLdNode {
  const language = ["English"];
  const contactPoint: JsonLdNode[] = [];
  if (facts.telephone || facts.email) {
    contactPoint.push({
      "@type": "ContactPoint",
      contactType: "admissions",
      telephone: facts.telephone,
      email: facts.email,
      areaServed: "IN",
      availableLanguage: language,
    });
  }
  if (facts.whatsappUrl) {
    contactPoint.push({
      "@type": "ContactPoint",
      contactType: "customer service",
      name: "WhatsApp",
      url: facts.whatsappUrl,
      areaServed: "IN",
      availableLanguage: language,
    });
  }

  const hasAddress = [facts.streetAddress, facts.locality, facts.region, facts.postalCode].some(
    Boolean,
  );

  return node({
    "@type": ["School", "LocalBusiness"],
    "@id": schoolId(facts.siteUrl),
    name: facts.schoolName,
    url: `${base(facts.siteUrl)}/`,
    description: facts.description,
    logo: facts.logoUrl ? { "@type": "ImageObject", url: facts.logoUrl } : undefined,
    image: facts.logoUrl,
    telephone: facts.telephone,
    email: facts.email,
    address: hasAddress
      ? {
          "@type": "PostalAddress",
          streetAddress: facts.streetAddress,
          addressLocality: facts.locality,
          addressRegion: facts.region,
          postalCode: facts.postalCode,
          addressCountry: "IN",
        }
      : undefined,
    areaServed: facts.locality ? { "@type": "City", name: facts.locality } : undefined,
    contactPoint,
    sameAs: facts.sameAs,
    foundingDate: facts.foundedYear ? String(facts.foundedYear) : undefined,
  });
}

export function buildWebSiteNode(facts: SchoolFacts): JsonLdNode {
  return node({
    "@type": "WebSite",
    "@id": websiteId(facts.siteUrl),
    url: `${base(facts.siteUrl)}/`,
    name: facts.schoolName,
    inLanguage: "en-IN",
    publisher: { "@id": schoolId(facts.siteUrl) },
  });
}

export interface WebPageInput {
  type: "WebPage" | "AboutPage" | "ContactPage";
  url: string;
  name: string;
  description?: string | null;
  dateModified?: Date | null;
  hasBreadcrumb: boolean;
}

export function buildWebPageNode(facts: SchoolFacts, page: WebPageInput): JsonLdNode {
  return node({
    "@type": page.type,
    "@id": `${page.url}#webpage`,
    url: page.url,
    name: page.name,
    description: page.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": websiteId(facts.siteUrl) },
    about: { "@id": schoolId(facts.siteUrl) },
    dateModified: page.dateModified?.toISOString(),
    breadcrumb: page.hasBreadcrumb ? { "@id": `${page.url}#breadcrumb` } : undefined,
  });
}

export interface Crumb {
  name: string;
  url: string;
}

/** Needs at least two levels to be useful, so the home page gets none. */
export function buildBreadcrumbNode(pageUrl: string, crumbs: Crumb[]): JsonLdNode | null {
  if (crumbs.length < 2) return null;
  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

export function buildFaqNode(
  pageUrl: string,
  faqs: { question: string; answer: string }[],
): JsonLdNode | null {
  if (faqs.length === 0) return null;
  return {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    url: pageUrl,
    isPartOf: { "@id": `${pageUrl}#webpage` },
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export interface NewsArticleInput {
  url: string;
  headline: string;
  description?: string | null;
  imageUrl?: string | null;
  datePublished: Date;
  dateModified: Date;
}

export function buildNewsArticleNode(facts: SchoolFacts, article: NewsArticleInput): JsonLdNode {
  const organization = node({
    "@type": "Organization",
    name: facts.schoolName,
    url: `${base(facts.siteUrl)}/`,
    logo: facts.logoUrl ? { "@type": "ImageObject", url: facts.logoUrl } : undefined,
  });

  return node({
    "@type": "NewsArticle",
    "@id": `${article.url}#article`,
    mainEntityOfPage: { "@id": `${article.url}#webpage` },
    headline: article.headline.slice(0, 110),
    description: article.description,
    image: article.imageUrl ? [article.imageUrl] : undefined,
    datePublished: article.datePublished.toISOString(),
    dateModified: article.dateModified.toISOString(),
    inLanguage: "en-IN",
    author: { "@type": "Organization", name: facts.schoolName, url: `${base(facts.siteUrl)}/` },
    publisher: organization,
  });
}

export function buildGraph(nodes: (JsonLdNode | null | undefined)[]) {
  return {
    "@context": "https://schema.org",
    "@graph": nodes.filter((item): item is JsonLdNode => Boolean(item)),
  };
}

export interface DataWarning {
  level: "warning" | "info";
  text: string;
}

/** Plain-language gaps in the business details that search engines rely on. */
export function structuredDataWarnings(facts: SchoolFacts): DataWarning[] {
  const warnings: DataWarning[] = [];
  if (!facts.telephone) {
    warnings.push({
      level: "warning",
      text: "No valid phone number yet (a placeholder like XXXXXXXXXX is not published). Set the Call number under Quick Contact.",
    });
  }
  if (!facts.email) warnings.push({ level: "warning", text: "No email address is set." });
  if (!facts.streetAddress) warnings.push({ level: "warning", text: "The address is empty." });
  if (!facts.locality) warnings.push({ level: "warning", text: "City or town is missing." });
  if (!facts.region) warnings.push({ level: "warning", text: "State is missing." });
  if (!facts.postalCode) warnings.push({ level: "warning", text: "PIN code is missing." });
  if (!facts.logoUrl)
    warnings.push({
      level: "warning",
      text: "No logo is chosen. Search engines use it to identify the school.",
    });
  if (facts.sameAs.length === 0) {
    warnings.push({
      level: "warning",
      text: "No social media or Google Business Profile links. These help search and AI engines recognise your school.",
    });
  }
  if (!facts.foundedYear)
    warnings.push({ level: "info", text: "Year founded is optional, but it adds a useful fact." });
  return warnings;
}

export interface EventInput {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  endDate?: string;
  cancelled: boolean;
  venue: string | null;
  /** The page the event is shown on. */
  url: string;
}

export function buildEventNode(facts: SchoolFacts, event: EventInput): JsonLdNode {
  const hasAddress = [facts.streetAddress, facts.locality, facts.region, facts.postalCode].some(
    Boolean,
  );

  return node({
    "@type": "Event",
    "@id": `${event.url}#event-${event.id}`,
    name: event.name,
    description: event.description,
    startDate: event.startDate,
    endDate: event.endDate,
    eventStatus: event.cancelled
      ? "https://schema.org/EventCancelled"
      : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: event.venue || facts.schoolName,
      address: hasAddress
        ? {
            "@type": "PostalAddress",
            streetAddress: facts.streetAddress,
            addressLocality: facts.locality,
            addressRegion: facts.region,
            postalCode: facts.postalCode,
            addressCountry: "IN",
          }
        : undefined,
    },
    organizer: { "@id": schoolId(facts.siteUrl) },
    url: event.url,
  });
}
