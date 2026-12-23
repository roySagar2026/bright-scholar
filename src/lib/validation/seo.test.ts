import { describe, expect, it } from "vitest";
import { type PageSeoInput, pageSeoSchema } from "./seo";

const valid: PageSeoInput = {
  seoTitle: "About AGM INTL SCHOOL | Cooch Behar",
  seoDescription: "Learn about our school.",
  canonicalUrl: "",
  ogImageId: "",
  noindex: false,
};

const check = (patch: Partial<PageSeoInput>) => pageSeoSchema.safeParse({ ...valid, ...patch });

describe("pageSeoSchema", () => {
  it("accepts valid settings and empty optional fields", () => {
    expect(check({}).success).toBe(true);
    expect(check({ seoTitle: "", seoDescription: "" }).success).toBe(true);
  });

  it("accepts a path or an https link as canonical", () => {
    expect(check({ canonicalUrl: "/about" }).success).toBe(true);
    expect(check({ canonicalUrl: "https://www.example.com/about" }).success).toBe(true);
  });

  it.each(["//evil.com", "javascript:alert(1)", "http://example.com", "about", "data:text/html,x"])(
    "rejects the canonical %s",
    (canonicalUrl) => {
      expect(check({ canonicalUrl }).success).toBe(false);
    },
  );

  it("rejects over-long text and bad image ids", () => {
    expect(check({ seoTitle: "x".repeat(71) }).success).toBe(false);
    expect(check({ seoDescription: "x".repeat(201) }).success).toBe(false);
    expect(check({ ogImageId: "abc" }).success).toBe(false);
  });
});
