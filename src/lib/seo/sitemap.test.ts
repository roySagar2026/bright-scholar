import { describe, expect, it } from "vitest";
import { buildSitemapEntries } from "./sitemap";

const siteUrl = "https://example.com";

describe("buildSitemapEntries", () => {
  const entries = buildSitemapEntries(siteUrl, {
    pages: [
      { slug: "about", noindex: false, lastModified: new Date("2026-12-01T00:00:00Z") },
      { slug: "", noindex: false, lastModified: null },
      { slug: "secret", noindex: true, lastModified: null },
    ],
    albums: [{ slug: "annual-day" }],
    notices: [{ slug: "winter-break", lastModified: new Date("2026-12-10T00:00:00Z") }],
    extraPaths: ["/about/facts"],
  });

  it("lists the home page first with the highest priority", () => {
    expect(entries[0]?.url).toBe("https://example.com/");
    expect(entries[0]?.priority).toBe(1);
  });

  it("leaves out noindex pages", () => {
    expect(entries.some((entry) => entry.url.includes("secret"))).toBe(false);
  });

  it("includes albums and notices with absolute URLs", () => {
    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain("https://example.com/about");
    expect(urls).toContain("https://example.com/gallery/annual-day");
    expect(urls).toContain("https://example.com/notices/winter-break");
  });

  it("keeps last-modified dates", () => {
    expect(entries.find((entry) => entry.url.endsWith("/about"))?.lastModified).toEqual(
      new Date("2026-12-01T00:00:00Z"),
    );
  });

  it("includes extra public pages", () => {
    expect(entries.map((entry) => entry.url)).toContain("https://example.com/about/facts");
  });
});
