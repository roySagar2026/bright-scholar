import { describe, expect, it } from "vitest";
import { buildRobots } from "./robots";

describe("buildRobots", () => {
  it("blocks everything outside production", () => {
    expect(
      buildRobots({ siteUrl: "https://x.test", indexable: false, blockedBots: ["GPTBot"] }),
    ).toEqual({
      rules: [{ userAgent: "*", disallow: "/" }],
    });
  });

  it("in production allows the site, hides private areas and links the sitemap", () => {
    const robots = buildRobots({ siteUrl: "https://x.test/", indexable: true, blockedBots: [] });
    expect(robots.sitemap).toBe("https://x.test/sitemap.xml");
    expect(robots.rules).toEqual([
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/preview/"] },
    ]);
  });

  it("adds a Disallow rule for each blocked bot and ignores unsafe names", () => {
    const robots = buildRobots({
      siteUrl: "https://x.test",
      indexable: true,
      blockedBots: ["GPTBot", "GPTBot", "bad bot\nDisallow: /", "CCBot"],
    });
    const rules = robots.rules as { userAgent: string; disallow: string | string[] }[];
    expect(rules.map((rule) => rule.userAgent)).toEqual(["*", "GPTBot", "CCBot"]);
  });
});
