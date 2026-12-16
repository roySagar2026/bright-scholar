import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { faqs } from "@/db/schema";

export const getVisibleFaqs = cache(async (category: string) => {
  try {
    return await getDb()
      .select()
      .from(faqs)
      .where(
        category
          ? and(eq(faqs.isVisible, true), eq(faqs.category, category))
          : eq(faqs.isVisible, true),
      )
      .orderBy(asc(faqs.position), asc(faqs.createdAt));
  } catch (error) {
    console.error("Failed to load FAQs", error);
    return [];
  }
});
