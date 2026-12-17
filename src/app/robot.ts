import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { publicEnv } from "@/lib/env.public";
import { getBlockedBots } from "@/lib/seo/queries";
import { buildRobots } from "@/lib/seo/robots";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const indexable = env.APP_ENV === "production";
  return buildRobots({
    siteUrl: publicEnv.NEXT_PUBLIC_SITE_URL,
    indexable,
    blockedBots: indexable ? await getBlockedBots() : [],
  });
}
