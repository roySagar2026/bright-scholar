"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { pages } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { pagePath } from "@/lib/seo/urls";
import { pageSeoSchema } from "@/lib/validation/seo";

export type SeoResult = { ok: true } | { ok: false; error: string };

export async function savePageSeoAction(key: string, input: unknown): Promise<SeoResult> {
  const user = await requireUser();
  if (!/^[a-z0-9-]+$/.test(key)) return { ok: false, error: "Page not found." };

  const parsed = pageSeoSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const v = parsed.data;

  let row: { slug: string; title: string } | undefined;
  try {
    [row] = await getDb()
      .update(pages)
      .set({
        seoTitle: v.seoTitle || null,
        seoDescription: v.seoDescription || null,
        canonicalUrl: v.canonicalUrl || null,
        ogImageId: v.ogImageId || null,
        noindex: v.noindex,
        updatedBy: user.id,
      })
      .where(eq(pages.key, key))
      .returning({ slug: pages.slug, title: pages.title });
  } catch (error) {
    const code =
      (error as { code?: string })?.code ?? (error as { cause?: { code?: string } })?.cause?.code;
    if (code === "23503")
      return { ok: false, error: "The selected image no longer exists. Choose it again." };
    console.error("Saving SEO failed", error);
    return { ok: false, error: "Could not save. Please try again." };
  }
  if (!row) return { ok: false, error: "Page not found." };

  await writeAudit({
    userId: user.id,
    action: "page_seo_update",
    entity: "page",
    entityId: key,
    summary: `Updated SEO for "${row.title}"${v.noindex ? " (hidden from search engines)" : ""}`,
  });

  revalidatePath(pagePath(row.slug));
  revalidatePath("/admin/seo");
  return { ok: true };
}
