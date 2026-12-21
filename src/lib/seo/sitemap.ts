import type { MetadataRoute } from "next";
import { absoluteUrl, pagePath } from "./urls";

export interface SitemapSource {
  pages: { slug: string; noindex: boolean; lastModified: Date | null }[];
  albums: { slug: string }[];
  notices: { slug: string; lastModified: Date | null }[];
  extraPaths: string[];
}

export function buildSitemapEntries(siteUrl: string, source: SitemapSource): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  const pages = [...source.pages].sort((a, b) => a.slug.localeCompare(b.slug));
  for (const page of pages) {
    if (page.noindex) continue;
    entries.push({
      url: absoluteUrl(pagePath(page.slug), siteUrl),
      lastModified: page.lastModified ?? undefined,
      priority: page.slug === "" ? 1 : 0.7,
    });
  }

  for (const album of source.albums) {
    entries.push({ url: absoluteUrl(`/gallery/${album.slug}`, siteUrl), priority: 0.5 });
  }

  for (const notice of source.notices) {
    entries.push({
      url: absoluteUrl(`/notices/${notice.slug}`, siteUrl),
      lastModified: notice.lastModified ?? undefined,
      priority: 0.5,
    });
  }

  for (const path of source.extraPaths) {
    entries.push({ url: absoluteUrl(path, siteUrl), priority: 0.6 });
  }

  return entries;
}
