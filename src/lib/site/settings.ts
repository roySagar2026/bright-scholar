import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { media, navItems, siteSettings } from "@/db/schema";
import { mediaUrl } from "@/lib/media/urls";
import { publicEnv } from "@/lib/env.public";
import type { NavNode, SiteImage, SiteSettings } from "./types";
import { toQuickContactSettings } from "./quick-contact";

function defaultSettings(): SiteSettings {
  return {
    schoolName: publicEnv.NEXT_PUBLIC_SITE_NAME,
    tagline: null,
    address: null,
    addressLocality: null,
    addressRegion: null,
    postalCode: null,
    googleBusinessUrl: null,
    foundedYear: null,
    accreditation: null,
    mapEmbedUrl: null,
    phones: [],
    emails: [],
    socialLinks: [],
    topBarItems: [],
    brandColors: {},
    footerText: null,
    darkModeEnabled: false,
    logoLight: null,
    logoDark: null,
    favicon: null,
    quickContact: null,
  };
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const db = getDb();
    const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
    if (!row) return defaultSettings();

    const ids = [row.logoLightId, row.logoDarkId, row.faviconId].filter((id): id is string =>
      Boolean(id),
    );
    const files = ids.length > 0 ? await db.select().from(media).where(inArray(media.id, ids)) : [];
    const image = (id: string | null): SiteImage | null => {
      const file = files.find((f) => f.id === id);
      return file
        ? {
            url: mediaUrl(file.storageKey),
            alt: file.altText,
            width: file.width,
            height: file.height,
          }
        : null;
    };

    return {
      schoolName: row.schoolName,
      tagline: row.tagline,
      address: row.address,
      addressLocality: row.addressLocality,
      addressRegion: row.addressRegion,
      postalCode: row.postalCode,
      googleBusinessUrl: row.googleBusinessUrl,
      foundedYear: row.foundedYear,
      accreditation: row.accreditation,
      mapEmbedUrl: row.mapEmbedUrl,
      phones: row.phones,
      emails: row.emails,
      socialLinks: row.socialLinks,
      topBarItems: row.topBarItems,
      brandColors: row.brandColors,
      footerText: row.footerText,
      darkModeEnabled: row.darkModeEnabled,
      logoLight: image(row.logoLightId),
      logoDark: image(row.logoDarkId),
      favicon: image(row.faviconId),
      quickContact: toQuickContactSettings(row),
    };
  } catch (error) {
    console.error("Failed to load site settings", error);
    return defaultSettings();
  }
});

export const getNavigation = cache(async (): Promise<{ header: NavNode[]; footer: NavNode[] }> => {
  try {
    const rows = await getDb()
      .select()
      .from(navItems)
      .where(eq(navItems.isVisible, true))
      .orderBy(asc(navItems.position));

    const nodes = new Map<string, NavNode>(
      rows.map((row) => [
        row.id,
        {
          id: row.id,
          label: row.label,
          href: row.href,
          opensInNewTab: row.opensInNewTab,
          children: [],
        },
      ]),
    );

    const header: NavNode[] = [];
    const footer: NavNode[] = [];
    for (const row of rows) {
      const node = nodes.get(row.id);
      if (!node) continue;
      if (row.parentId) {
        nodes.get(row.parentId)?.children.push(node);
      } else {
        (row.menu === "header" ? header : footer).push(node);
      }
    }
    return { header, footer };
  } catch (error) {
    console.error("Failed to load navigation", error);
    return { header: [], footer: [] };
  }
});
