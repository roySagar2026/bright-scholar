"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { type PageBlock, pages } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { parseBlocks } from "@/lib/blocks/parse";

export type PageActionResult =
  { ok: true; message: string; blocks?: PageBlock[] } | { ok: false; error: string };

const KEY_PATTERN = /^[a-z0-9-]+$/;

async function findPage(key: string) {
  if (!KEY_PATTERN.test(key)) return null;
  const [row] = await getDb().select().from(pages).where(eq(pages.key, key)).limit(1);
  return row ?? null;
}

const publicPath = (slug: string) => (slug ? `/${slug}` : "/");

export async function saveDraftAction(key: string, input: unknown): Promise<PageActionResult> {
  const user = await requireUser();
  const page = await findPage(key);
  if (!page) return { ok: false, error: "Page not found." };

  const parsed = parseBlocks(input);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  await getDb()
    .update(pages)
    .set({ draftBlocks: parsed.blocks, updatedBy: user.id })
    .where(eq(pages.id, page.id));

  await writeAudit({
    userId: user.id,
    action: "page_save_draft",
    entity: "page",
    entityId: page.key,
    summary: `Saved draft of "${page.title}" (${parsed.blocks.length} sections)`,
  });

  revalidatePath("/admin/pages");
  return { ok: true, message: "Draft saved. Use Preview to see it." };
}

export async function publishPageAction(key: string, input: unknown): Promise<PageActionResult> {
  const user = await requireUser();
  const page = await findPage(key);
  if (!page) return { ok: false, error: "Page not found." };

  const parsed = parseBlocks(input);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  await getDb()
    .update(pages)
    .set({
      draftBlocks: parsed.blocks,
      publishedBlocks: parsed.blocks,
      status: "published",
      publishedAt: new Date(),
      updatedBy: user.id,
    })
    .where(eq(pages.id, page.id));

  await writeAudit({
    userId: user.id,
    action: "page_publish",
    entity: "page",
    entityId: page.key,
    summary: `Published "${page.title}" (${parsed.blocks.length} sections)`,
  });

  revalidatePath(publicPath(page.slug));
  revalidatePath("/admin/pages");
  return { ok: true, message: "Published. The live page is updated." };
}

export async function discardDraftAction(key: string): Promise<PageActionResult> {
  const user = await requireUser();
  const page = await findPage(key);
  if (!page) return { ok: false, error: "Page not found." };

  await getDb()
    .update(pages)
    .set({ draftBlocks: page.publishedBlocks, updatedBy: user.id })
    .where(eq(pages.id, page.id));

  await writeAudit({
    userId: user.id,
    action: "page_discard_draft",
    entity: "page",
    entityId: page.key,
    summary: `Discarded draft changes of "${page.title}"`,
  });

  revalidatePath("/admin/pages");
  return {
    ok: true,
    message: "Draft reset to the published version.",
    blocks: page.publishedBlocks,
  };
}
