"use server";

import { asc, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { faqs } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { slugify } from "@/lib/slug";
import { faqSchema } from "@/lib/validation/faqs";
import { mediaIdSchema } from "@/lib/validation/media";

export type FaqResult = { ok: true } | { ok: false; error: string };

const refresh = () => {
  revalidatePath("/admin/faqs");
  revalidatePath("/", "layout");
};

export async function createFaqAction(): Promise<FaqResult> {
  const user = await requireUser();
  const db = getDb();

  const [last] = await db
    .select({ value: sql<number>`coalesce(max(${faqs.position}), -1)` })
    .from(faqs);
  const [row] = await db
    .insert(faqs)
    .values({
      question: "New question?",
      answer: "Write the answer here.",
      category: "general",
      isVisible: false,
      position: (last?.value ?? -1) + 1,
    })
    .returning({ id: faqs.id });

  await writeAudit({
    userId: user.id,
    action: "faq_create",
    entity: "faq",
    entityId: row?.id,
    summary: "Added an FAQ (hidden until published)",
  });
  refresh();
  return { ok: true };
}

export async function saveFaqAction(id: string, input: unknown): Promise<FaqResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  const parsed = faqSchema.safeParse(input);
  if (!parsedId.success) return { ok: false, error: "FAQ not found." };
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const v = parsed.data;
  const [row] = await getDb()
    .update(faqs)
    .set({
      question: v.question,
      answer: v.answer,
      category: slugify(v.category) || "general",
      isVisible: v.isVisible,
    })
    .where(eq(faqs.id, parsedId.data))
    .returning({ id: faqs.id });
  if (!row) return { ok: false, error: "FAQ not found." };

  await writeAudit({
    userId: user.id,
    action: "faq_update",
    entity: "faq",
    entityId: row.id,
    summary: `Updated FAQ "${v.question}"`,
  });
  refresh();
  return { ok: true };
}

export async function moveFaqAction(id: string, direction: -1 | 1): Promise<FaqResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "FAQ not found." };

  await getDb().transaction(async (tx) => {
    const rows = await tx
      .select({ id: faqs.id })
      .from(faqs)
      .orderBy(asc(faqs.position), asc(faqs.createdAt));
    const index = rows.findIndex((row) => row.id === parsedId.data);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= rows.length) return;

    const order = rows.map((row) => row.id);
    [order[index], order[target]] = [order[target] as string, order[index] as string];
    for (const [position, faqId] of order.entries()) {
      await tx.update(faqs).set({ position }).where(eq(faqs.id, faqId));
    }
  });

  await writeAudit({
    userId: user.id,
    action: "faq_reorder",
    entity: "faq",
    entityId: parsedId.data,
    summary: "Changed FAQ order",
  });
  refresh();
  return { ok: true };
}

export async function deleteFaqAction(id: string): Promise<FaqResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "FAQ not found." };

  const [row] = await getDb()
    .delete(faqs)
    .where(eq(faqs.id, parsedId.data))
    .returning({ question: faqs.question });
  if (!row) return { ok: false, error: "FAQ not found." };

  await writeAudit({
    userId: user.id,
    action: "faq_delete",
    entity: "faq",
    entityId: parsedId.data,
    summary: `Deleted FAQ "${row.question}"`,
  });
  refresh();
  return { ok: true };
}
