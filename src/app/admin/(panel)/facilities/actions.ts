"use server";

import { randomUUID } from "node:crypto";
import { and, asc, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { facilities } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { slugify } from "@/lib/slug";
import { facilitySchema } from "@/lib/validation/facilities";
import { mediaIdSchema } from "@/lib/validation/media";

export type FacilityResult = { ok: true } | { ok: false; error: string };

const refresh = () => {
  revalidatePath("/admin/facilities");
  revalidatePath("/", "layout");
};

const errorCode = (error: unknown) =>
  (error as { code?: string })?.code ?? (error as { cause?: { code?: string } })?.cause?.code;

async function uniqueSlug(base: string, selfId: string): Promise<string> {
  const db = getDb();
  for (let attempt = 1; attempt < 50; attempt++) {
    const candidate = attempt === 1 ? base : `${base}-${attempt}`;
    const [taken] = await db
      .select({ id: facilities.id })
      .from(facilities)
      .where(and(eq(facilities.slug, candidate), ne(facilities.id, selfId)))
      .limit(1);
    if (!taken) return candidate;
  }
  return `${base}-${randomUUID().slice(0, 6)}`;
}

export async function createFacilityAction(): Promise<FacilityResult> {
  const user = await requireUser();
  const db = getDb();

  const [last] = await db
    .select({ value: sql<number>`coalesce(max(${facilities.position}), -1)` })
    .from(facilities);
  const [row] = await db
    .insert(facilities)
    .values({
      slug: `new-facility-${randomUUID().slice(0, 6)}`,
      name: "New facility",
      summary: "One-line summary of this facility.",
      iconName: "School",
      isVisible: false,
      position: (last?.value ?? -1) + 1,
    })
    .returning({ id: facilities.id });

  await writeAudit({
    userId: user.id,
    action: "facility_create",
    entity: "facility",
    entityId: row?.id,
    summary: "Added a facility (hidden until published)",
  });
  refresh();
  return { ok: true };
}

export async function saveFacilityAction(id: string, input: unknown): Promise<FacilityResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  const parsed = facilitySchema.safeParse(input);
  if (!parsedId.success) return { ok: false, error: "Facility not found." };
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const v = parsed.data;
  const db = getDb();
  const [existing] = await db
    .select()
    .from(facilities)
    .where(eq(facilities.id, parsedId.data))
    .limit(1);
  if (!existing) return { ok: false, error: "Facility not found." };

  // The page anchor is created from the first real name, then stays stable so links never break.
  const slug = existing.slug.startsWith("new-facility-")
    ? await uniqueSlug(slugify(v.name) || "facility", existing.id)
    : existing.slug;

  try {
    await db
      .update(facilities)
      .set({
        slug,
        name: v.name,
        summary: v.summary,
        description: v.description || null,
        iconName: v.iconName,
        imageId: v.imageId || null,
        isVisible: v.isVisible,
      })
      .where(eq(facilities.id, existing.id));
  } catch (error) {
    const code = errorCode(error);
    if (code === "23503")
      return { ok: false, error: "The selected photo no longer exists. Choose it again." };
    if (code === "23505")
      return {
        ok: false,
        error: "Another facility already uses that address. Try a different name.",
      };
    console.error("Saving facility failed", error);
    return { ok: false, error: "Could not save. Please try again." };
  }

  await writeAudit({
    userId: user.id,
    action: "facility_update",
    entity: "facility",
    entityId: existing.id,
    summary: `Updated facility ${v.name}`,
  });
  refresh();
  return { ok: true };
}

export async function moveFacilityAction(id: string, direction: -1 | 1): Promise<FacilityResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Facility not found." };

  await getDb().transaction(async (tx) => {
    const rows = await tx
      .select({ id: facilities.id })
      .from(facilities)
      .orderBy(asc(facilities.position), asc(facilities.createdAt));
    const index = rows.findIndex((row) => row.id === parsedId.data);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= rows.length) return;

    const order = rows.map((row) => row.id);
    [order[index], order[target]] = [order[target] as string, order[index] as string];
    for (const [position, facilityId] of order.entries()) {
      await tx.update(facilities).set({ position }).where(eq(facilities.id, facilityId));
    }
  });

  await writeAudit({
    userId: user.id,
    action: "facility_reorder",
    entity: "facility",
    entityId: parsedId.data,
    summary: "Changed facility order",
  });
  refresh();
  return { ok: true };
}

export async function deleteFacilityAction(id: string): Promise<FacilityResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Facility not found." };

  const [row] = await getDb()
    .delete(facilities)
    .where(eq(facilities.id, parsedId.data))
    .returning({ name: facilities.name });
  if (!row) return { ok: false, error: "Facility not found." };

  await writeAudit({
    userId: user.id,
    action: "facility_delete",
    entity: "facility",
    entityId: parsedId.data,
    summary: `Deleted facility ${row.name}`,
  });
  refresh();
  return { ok: true };
}
