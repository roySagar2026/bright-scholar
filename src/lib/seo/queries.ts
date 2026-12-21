import "server-only";
import { and, asc, eq, lte } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { media, notices, pages, siteSettings } from "@/db/schema";
import { getVisibleAlbums } from "@/lib/collections/gallery";
import { mediaUrl } from "@/lib/media/urls";
import type { SitemapSource } from "./sitemap";

export async function getMediaUrlById(id: string | null | undefined): Promise<string | null> {
  if (!id) return null;
  try {
    const [row] = await getDb()
      .select({ storageKey: media.storageKey })
      .from(media)
      .where(eq(media.id, id))
      .limit(1);
    return row ? mediaUrl(row.storageKey) : null;
  } catch {
    return null;
  }
}

export const getDefaultOgImageUrl = cache(async (): Promise<string | null> => {
  try {
    const [home] = await getDb()
      .select({ ogImageId: pages.ogImageId })
      .from(pages)
      .where(eq(pages.key, "home"))
      .limit(1);
    return getMediaUrlById(home?.ogImageId);
  } catch {
    return null;
  }
});

export async function getBlockedBots(): Promise<string[]> {
  try {
    const [row] = await getDb()
      .select({ policy: siteSettings.aiCrawlerPolicy })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);
    return row?.policy.blockedBots ?? [];
  } catch {
    return [];
  }
}

export async function getSitemapSource(): Promise<SitemapSource> {
  try {
    const db = getDb();
    const [pageRows, noticeRows, albums] = await Promise.all([
      db
        .select({
          slug: pages.slug,
          noindex: pages.noindex,
          publishedAt: pages.publishedAt,
          updatedAt: pages.updatedAt,
        })
        .from(pages)
        .where(eq(pages.status, "published"))
        .orderBy(asc(pages.slug)),
      db
        .select({ slug: notices.slug, updatedAt: notices.updatedAt })
        .from(notices)
        .where(and(eq(notices.status, "published"), lte(notices.publishedAt, new Date()))),
      getVisibleAlbums(),
    ]);

    return {
      pages: pageRows.map((row) => ({
        slug: row.slug,
        noindex: row.noindex,
        lastModified: row.publishedAt ?? row.updatedAt,
      })),
      albums: albums.map((album) => ({ slug: album.slug })),
      notices: noticeRows.map((row) => ({ slug: row.slug, lastModified: row.updatedAt })),
      extraPaths: ["/about/facts"],
    };
  } catch (error) {
    console.error("Failed to build sitemap data", error);
    return { pages: [], albums: [], notices: [], extraPaths: [] };
  }
}
