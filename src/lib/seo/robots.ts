import type { MetadataRoute } from "next";

interface RobotsArgs {
  siteUrl: string;
  indexable: boolean;
  blockedBots: string[];
}

const SAFE_BOT_NAME = /^[A-Za-z0-9._-]{2,60}$/;

export function buildRobots({ siteUrl, indexable, blockedBots }: RobotsArgs): MetadataRoute.Robots {
  if (!indexable) return { rules: [{ userAgent: "*", disallow: "/" }] };

  const bots = [...new Set(blockedBots.filter((name) => SAFE_BOT_NAME.test(name)))];

  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/preview/"] },
      ...bots.map((userAgent) => ({ userAgent, disallow: "/" })),
    ],
    sitemap: `${siteUrl.replace(/\/$/, "")}/sitemap.xml`,
  };
}
