import { describe, expect, it } from "vitest";
import { buildLlmsTxt } from "./llms";

const base = {
  schoolName: "AGM INTL SCHOOL",
  siteUrl: "https://www.brightscholar.example/",
  summary: "AGM INTL SCHOOL is a school in Cooch Behar.",
  pages: [
    { title: "Home", path: "/", description: "Welcome." },
    { title: "Admissions", path: "/admissions", description: "How to\napply   online" },
    { title: "Contact", path: "/contact", description: null },
  ],
  notices: [{ title: "Winter Break", slug: "winter-break" }],
};

describe("buildLlmsTxt", () => {
  const text = buildLlmsTxt(base);
  const lines = text.split("\n");

  it("opens with an H1 name and a blockquote summary", () => {
    expect(lines[0]).toBe("# AGM INTL SCHOOL");
    expect(lines[2]).toBe("> AGM INTL SCHOOL is a school in Cooch Behar.");
  });

  it("links the key facts first, with absolute URLs", () => {
    expect(text).toContain(
      "- [Key facts about AGM INTL SCHOOL](https://www.brightscholar.example/about/facts)",
    );
    expect(text).toContain("](https://www.brightscholar.example/llms-full.txt)");
  });

  it("lists pages with one-line descriptions and skips empty ones", () => {
    expect(text).toContain("- [Home](https://www.brightscholar.example/): Welcome.");
    expect(text).toContain(
      "- [Admissions](https://www.brightscholar.example/admissions): How to apply online",
    );
    expect(text).toContain("- [Contact](https://www.brightscholar.example/contact)\n");
  });

  it("lists notices and the optional sitemap", () => {
    expect(text).toContain("https://www.brightscholar.example/notices/winter-break");
    expect(text).toContain("## Optional");
    expect(text).toContain("https://www.brightscholar.example/sitemap.xml");
  });

  it("leaves out empty sections", () => {
    const bare = buildLlmsTxt({ ...base, pages: [], notices: [] });
    expect(bare).not.toContain("## Pages");
    expect(bare).not.toContain("## Latest notices");
  });

  it("strips brackets from titles so links stay valid", () => {
    expect(
      buildLlmsTxt({ ...base, pages: [{ title: "A [test] page", path: "/a", description: null }] }),
    ).toContain("- [A test page](");
  });
});
