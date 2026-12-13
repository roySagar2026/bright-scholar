import "server-only";
import { and, eq } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { pages } from "@/db/schema";

const SLUG_PATTERN = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/;

export const isValidSlug = (slug: string) => slug === "" || SLUG_PATTERN.test(slug);

export const getPublishedPage = cache(async (slug: string) => {
  if (!isValidSlug(slug)) return null;
  const [row] = await getDb()
    .select()
    .from(pages)
    .where(and(eq(pages.slug, slug), eq(pages.status, "published")))
    .limit(1);
  return row ?? null;
});

export async function getPageByKey(key: string) {
  const [row] = await getDb().select().from(pages).where(eq(pages.key, key)).limit(1);
  return row ?? null;
}
