import "server-only";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { redirects } from "@/db/schema";
import type { RedirectRule } from "./paths";

export const getActiveRules = cache(async (): Promise<RedirectRule[]> => {
  try {
    return await getDb()
      .select({
        fromPath: redirects.fromPath,
        toPath: redirects.toPath,
        statusCode: redirects.statusCode,
      })
      .from(redirects)
      .where(eq(redirects.isActive, true))
      .limit(1000);
  } catch (error) {
    console.error("Failed to load redirects", error);
    return [];
  }
});
