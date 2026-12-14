"use server";

import { asc, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { staff } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { staffSchema } from "@/lib/validation/staff";
import { mediaIdSchema } from "@/lib/validation/media";

export type StaffResult = { ok: true } | { ok: false; error: string };

const refresh = () => {
  revalidatePath("/admin/staff");
  revalidatePath("/", "layout");
};

export async function createStaffAction(): Promise<StaffResult> {
  const user = await requireUser();
  const db = getDb();

  const [last] = await db
    .select({ value: sql<number>`coalesce(max(${staff.position}), -1)` })
    .from(staff);
  const [row] = await db
    .insert(staff)
    .values({
      name: "New person",
      roleTitle: "Role",
      group: "leadership",
      isVisible: false,
      position: (last?.value ?? -1) + 1,
    })
    .returning({ id: staff.id });

  await writeAudit({
    userId: user.id,
    action: "staff_create",
    entity: "staff",
    entityId: row?.id,
    summary: "Added a person (hidden until published)",
  });
  refresh();
  return { ok: true };
}

export async function saveStaffAction(id: string, input: unknown): Promise<StaffResult> {
  const user = await requireUser();

  const parsedId = mediaIdSchema.safeParse(id);
  const parsed = staffSchema.safeParse(input);
  if (!parsedId.success) return { ok: false, error: "Person not found." };
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const v = parsed.data;
  try {
    const [row] = await getDb()
      .update(staff)
      .set({
        name: v.name,
        roleTitle: v.roleTitle,
        bio: v.bio || null,
        photoId: v.photoId || null,
        group: v.group,
        isVisible: v.isVisible,
      })
      .where(eq(staff.id, parsedId.data))
      .returning({ id: staff.id });
    if (!row) return { ok: false, error: "Person not found." };
  } catch (error) {
    const code =
      (error as { code?: string })?.code ?? (error as { cause?: { code?: string } })?.cause?.code;
    if (code === "23503")
      return { ok: false, error: "The selected photo no longer exists. Choose it again." };
    console.error("Saving staff failed", error);
    return { ok: false, error: "Could not save. Please try again." };
  }

  await writeAudit({
    userId: user.id,
    action: "staff_update",
    entity: "staff",
    entityId: parsedId.data,
    summary: `Updated ${v.name}`,
  });
  refresh();
  return { ok: true };
}

export async function moveStaffAction(id: string, direction: -1 | 1): Promise<StaffResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Person not found." };

  await getDb().transaction(async (tx) => {
    const rows = await tx
      .select({ id: staff.id })
      .from(staff)
      .orderBy(asc(staff.position), asc(staff.createdAt));
    const index = rows.findIndex((row) => row.id === parsedId.data);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= rows.length) return;

    const order = rows.map((row) => row.id);
    [order[index], order[target]] = [order[target] as string, order[index] as string];
    for (const [position, personId] of order.entries()) {
      await tx.update(staff).set({ position }).where(eq(staff.id, personId));
    }
  });

  await writeAudit({
    userId: user.id,
    action: "staff_reorder",
    entity: "staff",
    entityId: parsedId.data,
    summary: "Changed staff order",
  });
  refresh();
  return { ok: true };
}

export async function deleteStaffAction(id: string): Promise<StaffResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Person not found." };

  const [row] = await getDb()
    .delete(staff)
    .where(eq(staff.id, parsedId.data))
    .returning({ name: staff.name });
  if (!row) return { ok: false, error: "Person not found." };

  await writeAudit({
    userId: user.id,
    action: "staff_delete",
    entity: "staff",
    entityId: parsedId.data,
    summary: `Deleted ${row.name}`,
  });
  refresh();
  return { ok: true };
}
