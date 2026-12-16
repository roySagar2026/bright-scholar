"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { inquiries } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireRole, requireUser } from "@/lib/auth/guards";
import { INQUIRY_STATUSES, referenceFor, STATUS_LABELS } from "@/lib/inquiries/labels";
import { mediaIdSchema } from "@/lib/validation/media";

export type InquiryResult = { ok: true } | { ok: false; error: string };

const updateSchema = z.object({
  status: z.enum(INQUIRY_STATUSES),
  notes: z.string().trim().max(2000, "Notes must be 2000 characters or fewer"),
});

const refresh = (id?: string) => {
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/inquiries");
  if (id) revalidatePath(`/admin/inquiries/${id}`);
};

export async function updateInquiryAction(id: string, input: unknown): Promise<InquiryResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  const parsed = updateSchema.safeParse(input);
  if (!parsedId.success) return { ok: false, error: "Application not found." };
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const db = getDb();
  const [existing] = await db
    .select()
    .from(inquiries)
    .where(eq(inquiries.id, parsedId.data))
    .limit(1);
  if (!existing) return { ok: false, error: "Application not found." };

  const { status, notes } = parsed.data;
  await db
    .update(inquiries)
    .set({ status, notes: notes || null })
    .where(eq(inquiries.id, existing.id));

  const changes: string[] = [];
  if (existing.status !== status)
    changes.push(`status ${STATUS_LABELS[existing.status]} to ${STATUS_LABELS[status]}`);
  if ((existing.notes ?? "") !== notes) changes.push("notes updated");

  await writeAudit({
    userId: user.id,
    action: "inquiry_update",
    entity: "inquiry",
    entityId: existing.id,
    summary: `${referenceFor(existing.id)}: ${changes.length > 0 ? changes.join(", ") : "saved with no changes"}`,
  });

  refresh(existing.id);
  return { ok: true };
}

export async function deleteInquiryAction(id: string): Promise<InquiryResult> {
  const user = await requireRole("admin");
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Application not found." };

  const [row] = await getDb()
    .delete(inquiries)
    .where(eq(inquiries.id, parsedId.data))
    .returning({ id: inquiries.id });
  if (!row) return { ok: false, error: "Application not found." };

  await writeAudit({
    userId: user.id,
    action: "inquiry_delete",
    entity: "inquiry",
    entityId: row.id,
    summary: `Deleted ${referenceFor(row.id)}`,
  });

  refresh();
  return { ok: true };
}
