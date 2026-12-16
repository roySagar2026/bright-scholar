"use server";

import { randomUUID } from "node:crypto";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { notices } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { fromIstInputValue } from "@/lib/format";
import { slugify } from "@/lib/slug";
import { mediaIdSchema } from "@/lib/validation/media";
import { noticeSchema } from "@/lib/validation/notices";

export type NoticeResult = { ok: true; id?: string } | { ok: false; error: string };

const refresh = () => {
  revalidatePath("/admin/notices");
  revalidatePath("/", "layout");
};

const errorCode = (error: unknown) =>
  (error as { code?: string })?.code ?? (error as { cause?: { code?: string } })?.cause?.code;

async function uniqueSlug(base: string, selfId: string): Promise<string> {
  const db = getDb();
  for (let attempt = 1; attempt < 50; attempt++) {
    const candidate = attempt === 1 ? base : `${base}-${attempt}`;
    const [taken] = await db
      .select({ id: notices.id })
      .from(notices)
      .where(and(eq(notices.slug, candidate), ne(notices.id, selfId)))
      .limit(1);
    if (!taken) return candidate;
  }
  return `${base}-${randomUUID().slice(0, 6)}`;
}

export async function createNoticeAction(): Promise<NoticeResult> {
  const user = await requireUser();

  const [row] = await getDb()
    .insert(notices)
    .values({
      slug: `new-notice-${randomUUID().slice(0, 6)}`,
      title: "New notice",
      body: "Write the notice here.",
      status: "draft",
    })
    .returning({ id: notices.id });

  await writeAudit({
    userId: user.id,
    action: "notice_create",
    entity: "notice",
    entityId: row?.id,
    summary: "Added a notice (draft)",
  });
  refresh();
  return { ok: true, id: row?.id };
}

export async function saveNoticeAction(id: string, input: unknown): Promise<NoticeResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  const parsed = noticeSchema.safeParse(input);
  if (!parsedId.success) return { ok: false, error: "Notice not found." };
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const v = parsed.data;
  const db = getDb();
  const [existing] = await db.select().from(notices).where(eq(notices.id, parsedId.data)).limit(1);
  if (!existing) return { ok: false, error: "Notice not found." };

  const slug = existing.slug.startsWith("new-notice-")
    ? await uniqueSlug(slugify(v.title) || "notice", existing.id)
    : existing.slug;

  const typed = v.publishAt ? fromIstInputValue(v.publishAt) : null;
  const publishedAt =
    v.status === "published" ? (typed ?? existing.publishedAt ?? new Date()) : typed;

  try {
    await db
      .update(notices)
      .set({
        slug,
        title: v.title,
        excerpt: v.excerpt || null,
        body: v.body,
        imageId: v.imageId || null,
        isPinned: v.isPinned,
        status: v.status,
        publishedAt,
      })
      .where(eq(notices.id, existing.id));
  } catch (error) {
    const code = errorCode(error);
    if (code === "23503")
      return { ok: false, error: "The selected photo no longer exists. Choose it again." };
    if (code === "23505")
      return {
        ok: false,
        error: "Another notice already uses that address. Try a different title.",
      };
    console.error("Saving notice failed", error);
    return { ok: false, error: "Could not save. Please try again." };
  }

  await writeAudit({
    userId: user.id,
    action: "notice_update",
    entity: "notice",
    entityId: existing.id,
    summary: `Saved notice "${v.title}" (${v.status})`,
  });
  refresh();
  return { ok: true };
}

export async function deleteNoticeAction(id: string): Promise<NoticeResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Notice not found." };

  const [row] = await getDb()
    .delete(notices)
    .where(eq(notices.id, parsedId.data))
    .returning({ title: notices.title });
  if (!row) return { ok: false, error: "Notice not found." };

  await writeAudit({
    userId: user.id,
    action: "notice_delete",
    entity: "notice",
    entityId: parsedId.data,
    summary: `Deleted notice "${row.title}"`,
  });
  refresh();
  return { ok: true };
}
