import { describe, expect, it } from "vitest";
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildGraph,
  buildNewsArticleNode,
  buildSchoolNode,
  buildWebPageNode,
  buildWebSiteNode,
  compact,
  type SchoolFacts,
  structuredDataWarnings,
  toE164,
  buildEventNode,
} from "./build";

const facts: SchoolFacts = {
  schoolName: "AGM INTL SCHOOL",
  siteUrl: "https://www.brightscholar.example/",
  description: "A school in Cooch Behar.",
  logoUrl: "https://www.brightscholar.example/media/media/logo.webp",
  streetAddress: "Demo Road",
  locality: "Cooch Behar",
  region: "West Bengal",
  postalCode: "736101",
  telephone: "+919876543210",
  email: "info@brightscholar.example",
  whatsappUrl: "https://wa.me/919876543210",
  sameAs: ["https://www.facebook.com/brightscholar"],
  foundedYear: 2010,
};

describe("toE164", () => {
  it("builds international numbers", () => {
    expect(toE164("91", "98765 43210")).toBe("+919876543210");
    expect(toE164("+91", "+91 98765-43210")).toBe("+919876543210");
  });

  it("never publishes placeholders or invalid numbers", () => {
    expect(toE164("91", "XXXXXXXXXX")).toBeNull();
    expect(toE164("91", "12345")).toBeNull();
    expect(toE164("91", "")).toBeNull();
  });
});

describe("compact", () => {
  it("drops empty values but keeps zero and false", () => {
    expect(
      compact({
        a: "",
        b: null,
        c: undefined,
        d: [],
        e: {},
        f: 0,
        g: false,
        h: { i: "" },
        j: ["", "x"],
      }),
    ).toEqual({
      f: 0,
      g: false,
      j: ["x"],
    });
  });
});

describe("buildSchoolNode", () => {
  const school = buildSchoolNode(facts);

  it("is both a School and a LocalBusiness with a stable id", () => {
    expect(school["@type"]).toEqual(["School", "LocalBusiness"]);
    expect(school["@id"]).toBe("https://www.brightscholar.example/#school");
  });

  it("carries the same name, address, phone and email everywhere (NAP)", () => {
    expect(school.name).toBe("AGM INTL SCHOOL");
    expect(school.telephone).toBe("+919876543210");
    expect(school.email).toBe("info@brightscholar.example");
    expect(school.address).toEqual({
      "@type": "PostalAddress",
      streetAddress: "Demo Road",
      addressLocality: "Cooch Behar",
      addressRegion: "West Bengal",
      postalCode: "736101",
      addressCountry: "IN",
    });
  });

  it("has contact points for phone and email, and for WhatsApp", () => {
    const points = school.contactPoint as Record<string, unknown>[];
    expect(points).toHaveLength(2);
    expect(points[0]).toMatchObject({ contactType: "admissions", telephone: "+919876543210" });
    expect(points[1]).toMatchObject({ name: "WhatsApp", url: "https://wa.me/919876543210" });
  });

  it("lists sameAs links and the founding year", () => {
    expect(school.sameAs).toEqual(["https://www.facebook.com/brightscholar"]);
    expect(school.foundingDate).toBe("2010");
  });

  it("leaves out anything that is missing", () => {
    const sparse = buildSchoolNode({
      ...facts,
      telephone: null,
      email: null,
      whatsappUrl: null,
      streetAddress: null,
      locality: null,
      region: null,
      postalCode: null,
      sameAs: [],
      logoUrl: null,
      foundedYear: null,
      description: null,
    });
    expect(sparse).not.toHaveProperty("telephone");
    expect(sparse).not.toHaveProperty("address");
    expect(sparse).not.toHaveProperty("contactPoint");
    expect(sparse).not.toHaveProperty("sameAs");
    expect(sparse).not.toHaveProperty("logo");
  });
});

describe("page nodes", () => {
  it("builds a website node that points at the school", () => {
    expect(buildWebSiteNode(facts).publisher).toEqual({
      "@id": "https://www.brightscholar.example/#school",
    });
  });

  it("builds a web page node linked to the site, the school and its breadcrumb", () => {
    const page = buildWebPageNode(facts, {
      type: "AboutPage",
      url: "https://www.brightscholar.example/about",
      name: "About Us",
      dateModified: new Date("2026-12-16T00:00:00Z"),
      hasBreadcrumb: true,
    });
    expect(page["@type"]).toBe("AboutPage");
    expect(page.isPartOf).toEqual({ "@id": "https://www.brightscholar.example/#website" });
    expect(page.breadcrumb).toEqual({
      "@id": "https://www.brightscholar.example/about#breadcrumb",
    });
    expect(page.dateModified).toBe("2026-12-16T00:00:00.000Z");
  });

  it("numbers breadcrumb items and skips single-level trails", () => {
    expect(
      buildBreadcrumbNode("https://x.test/", [{ name: "Home", url: "https://x.test/" }]),
    ).toBeNull();
    const trail = buildBreadcrumbNode("https://x.test/about", [
      { name: "Home", url: "https://x.test/" },
      { name: "About", url: "https://x.test/about" },
    ]);
    expect((trail?.itemListElement as { position: number }[]).map((item) => item.position)).toEqual(
      [1, 2],
    );
  });
});

describe("buildFaqNode", () => {
  it("returns null without questions", () => {
    expect(buildFaqNode("https://x.test/faqs", [])).toBeNull();
  });

  it("lists each question with its accepted answer", () => {
    const faq = buildFaqNode("https://x.test/faqs", [
      { question: "How do I apply?", answer: "Fill the form." },
    ]);
    expect(faq?.["@type"]).toBe("FAQPage");
    expect(faq?.mainEntity).toEqual([
      {
        "@type": "Question",
        name: "How do I apply?",
        acceptedAnswer: { "@type": "Answer", text: "Fill the form." },
      },
    ]);
  });
});

describe("buildNewsArticleNode", () => {
  const article = buildNewsArticleNode(facts, {
    url: "https://x.test/notices/winter-break",
    headline: "H".repeat(150),
    imageUrl: "https://x.test/media/a.webp",
    datePublished: new Date("2026-12-01T00:00:00Z"),
    dateModified: new Date("2026-12-05T00:00:00Z"),
  });

  it("trims long headlines to 110 characters", () => {
    expect((article.headline as string).length).toBe(110);
  });

  it("includes dates, image, author and publisher", () => {
    expect(article.datePublished).toBe("2026-12-01T00:00:00.000Z");
    expect(article.image).toEqual(["https://x.test/media/a.webp"]);
    expect(article.author).toMatchObject({ "@type": "Organization", name: "AGM INTL SCHOOL" });
    expect(article.publisher).toMatchObject({ "@type": "Organization", name: "AGM INTL SCHOOL" });
  });
});

describe("buildGraph", () => {
  it("wraps nodes in a schema.org graph and skips nulls", () => {
    const graph = buildGraph([{ "@type": "A" }, null, undefined, { "@type": "B" }]);
    expect(graph["@context"]).toBe("https://schema.org");
    expect(graph["@graph"]).toHaveLength(2);
  });
});

describe("structuredDataWarnings", () => {
  it("is quiet when everything is filled in", () => {
    expect(structuredDataWarnings(facts)).toEqual([]);
  });

  it("flags gaps in plain language", () => {
    const warnings = structuredDataWarnings({
      ...facts,
      telephone: null,
      postalCode: null,
      sameAs: [],
      foundedYear: null,
    });
    const texts = warnings.map((warning) => warning.text).join(" ");
    expect(texts).toContain("phone number");
    expect(texts).toContain("PIN code");
    expect(texts).toContain("Google Business Profile");
    expect(warnings.find((warning) => warning.text.includes("Year founded"))?.level).toBe("info");
  });
});

describe("buildEventNode", () => {
  const input = {
    id: "e1",
    name: "Open day",
    description: "Campus tour",
    startDate: "2026-12-20T10:00:00+05:30",
    endDate: "2026-12-20T13:00:00+05:30",
    cancelled: false,
    venue: null,
    url: "https://www.brightscholar.example/admissions",
  };

  it("is an in-person event at the school's address, organised by the school", () => {
    const event = buildEventNode(facts, input);
    expect(event["@type"]).toBe("Event");
    expect(event.eventStatus).toBe("https://schema.org/EventScheduled");
    expect(event.eventAttendanceMode).toBe("https://schema.org/OfflineEventAttendanceMode");
    expect(event.organizer).toEqual({ "@id": "https://www.brightscholar.example/#school" });
    expect(event.location).toMatchObject({
      "@type": "Place",
      name: "AGM INTL SCHOOL",
      address: { "@type": "PostalAddress", postalCode: "736101", addressCountry: "IN" },
    });
  });

  it("marks cancelled events and uses a custom venue name", () => {
    const event = buildEventNode(facts, { ...input, cancelled: true, venue: "Main hall" });
    expect(event.eventStatus).toBe("https://schema.org/EventCancelled");
    expect(event.location).toMatchObject({ name: "Main hall" });
  });

  it("drops the end date when there is none", () => {
    expect(buildEventNode(facts, { ...input, endDate: undefined })).not.toHaveProperty("endDate");
  });
});
