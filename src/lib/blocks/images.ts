import "server-only";
import { inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { media } from "@/db/schema";
import { mediaUrl } from "@/lib/media/urls";
import type { SiteImage } from "@/lib/site/types";

export async function getBlockImages(ids: string[]): Promise<Map<string, SiteImage>> {
  if (ids.length === 0) return new Map();
  try {
    const rows = await getDb().select().from(media).where(inArray(media.id, ids));
    return new Map(
      rows.map((row) => [
        row.id,
        { url: mediaUrl(row.storageKey), alt: row.altText, width: row.width, height: row.height },
      ]),
    );
  } catch (error) {
    console.error("Failed to load section images", error);
    return new Map();
  }
}
