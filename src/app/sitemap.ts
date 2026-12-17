import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env.public";
import { getSitemapSource } from "@/lib/seo/queries";
import { buildSitemapEntries } from "@/lib/seo/sitemap";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemapEntries(publicEnv.NEXT_PUBLIC_SITE_URL, await getSitemapSource());
}
