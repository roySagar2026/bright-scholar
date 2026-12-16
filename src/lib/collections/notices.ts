import "server-only";
import { and, desc, eq, lte } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { notices } from "@/db/schema";

const isLive = () => and(eq(notices.status, "published"), lte(notices.publishedAt, new Date()));

export const getPublishedNotices = cache(async (limit: number) => {
  try {
    return await getDb()
      .select()
      .from(notices)
      .where(isLive())
      .orderBy(desc(notices.isPinned), desc(notices.publishedAt))
      .limit(limit);
  } catch (error) {
    console.error("Failed to load notices", error);
    return [];
  }
});

export const getNoticeBySlug = cache(async (slug: string) => {
  try {
    const [row] = await getDb()
      .select()
      .from(notices)
      .where(and(eq(notices.slug, slug), isLive()))
      .limit(1);
    return row ?? null;
  } catch (error) {
    console.error("Failed to load notice", error);
    return null;
  }
});
