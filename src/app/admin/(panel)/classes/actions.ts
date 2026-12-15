"use server";

import { randomUUID } from "node:crypto";
import { and, asc, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { classFeeItems, classSyllabusSubjects, classes } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { linesFromText } from "@/lib/classes/lines";
import { slugify } from "@/lib/slug";
import { classDetailsSchema, feeItemsSchema, syllabusSchema } from "@/lib/validation/classes";
import { mediaIdSchema } from "@/lib/validation/media";

export type ClassResult = { ok: true; id?: string } | { ok: false; error: string };

const refresh = () => {
  revalidatePath("/admin/classes");
  revalidatePath("/", "layout");
};

const errorCode = (error: unknown) =>
  (error as { code?: string })?.code ?? (error as { cause?: { code?: string } })?.cause?.code;

async function uniqueSlug(base: string, selfId: string): Promise<string> {
  const db = getDb();
  for (let attempt = 1; attempt < 50; attempt++) {
    const candidate = attempt === 1 ? base : `${base}-${attempt}`;
    const [taken] = await db
      .select({ id: classes.id })
      .from(classes)
      .where(and(eq(classes.slug, candidate), ne(classes.id, selfId)))
      .limit(1);
    if (!taken) return candidate;
  }
  return `${base}-${randomUUID().slice(0, 6)}`;
}

export async function createClassAction(): Promise<ClassResult> {
  const user = await requireUser();
  const db = getDb();

  const [last] = await db
    .select({ value: sql<number>`coalesce(max(${classes.position}), -1)` })
    .from(classes);
  const [row] = await db
    .insert(classes)
    .values({
      slug: `new-class-${randomUUID().slice(0, 6)}`,
      name: "New class",
      ageLabel: "3+ years",
      shortDescription: "Short description of this class.",
      isVisible: false,
      position: (last?.value ?? -1) + 1,
    })
    .returning({ id: classes.id });

  await writeAudit({
    userId: user.id,
    action: "class_create",
    entity: "class",
    entityId: row?.id,
    summary: "Added a class (hidden until published)",
  });
  refresh();
  return { ok: true, id: row?.id };
}

export async function saveClassDetailsAction(id: string, input: unknown): Promise<ClassResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  const parsed = classDetailsSchema.safeParse(input);
  if (!parsedId.success) return { ok: false, error: "Class not found." };
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const v = parsed.data;
  const db = getDb();
  const [existing] = await db.select().from(classes).where(eq(classes.id, parsedId.data)).limit(1);
  if (!existing) return { ok: false, error: "Class not found." };

  // The address anchor is created from the first real name, then stays stable so links never break.
  const slug = existing.slug.startsWith("new-class-")
    ? await uniqueSlug(slugify(v.name) || "class", existing.id)
    : existing.slug;

  try {
    await db
      .update(classes)
      .set({
        slug,
        name: v.name,
        ageLabel: v.ageLabel,
        shortDescription: v.shortDescription,
        overview: v.overview || null,
        outcomes: v.outcomes.map((item) => item.value),
        curricular: v.curricular.map((item) => item.value),
        isVisible: v.isVisible,
      })
      .where(eq(classes.id, existing.id));
  } catch (error) {
    if (errorCode(error) === "23505")
      return { ok: false, error: "Another class already uses that address. Try a different name." };
    console.error("Saving class failed", error);
    return { ok: false, error: "Could not save. Please try again." };
  }

  await writeAudit({
    userId: user.id,
    action: "class_update",
    entity: "class",
    entityId: existing.id,
    summary: `Updated class ${v.name}`,
  });
  refresh();
  return { ok: true };
}

export async function saveFeeItemsAction(classId: string, input: unknown): Promise<ClassResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(classId);
  const parsed = feeItemsSchema.safeParse(input);
  if (!parsedId.success) return { ok: false, error: "Class not found." };
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the fees." };

  const db = getDb();
  const [existing] = await db
    .select({ name: classes.name })
    .from(classes)
    .where(eq(classes.id, parsedId.data))
    .limit(1);
  if (!existing) return { ok: false, error: "Class not found." };

  await db.transaction(async (tx) => {
    await tx.delete(classFeeItems).where(eq(classFeeItems.classId, parsedId.data));
    if (parsed.data.items.length > 0) {
      await tx.insert(classFeeItems).values(
        parsed.data.items.map((item, position) => ({
          classId: parsedId.data,
          category: item.category,
          label: item.label,
          amountInr: item.amountInr,
          frequency: item.frequency,
          isOptional: item.isOptional,
          note: item.note || null,
          position,
        })),
      );
    }
  });

  await writeAudit({
    userId: user.id,
    action: "fees_update",
    entity: "class",
    entityId: parsedId.data,
    summary: `Saved ${parsed.data.items.length} fee items for ${existing.name}`,
  });
  refresh();
  return { ok: true };
}

export async function saveSyllabusAction(classId: string, input: unknown): Promise<ClassResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(classId);
  const parsed = syllabusSchema.safeParse(input);
  if (!parsedId.success) return { ok: false, error: "Class not found." };
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the syllabus." };

  const db = getDb();
  const [existing] = await db
    .select({ name: classes.name })
    .from(classes)
    .where(eq(classes.id, parsedId.data))
    .limit(1);
  if (!existing) return { ok: false, error: "Class not found." };

  await db.transaction(async (tx) => {
    await tx.delete(classSyllabusSubjects).where(eq(classSyllabusSubjects.classId, parsedId.data));
    if (parsed.data.subjects.length > 0) {
      await tx.insert(classSyllabusSubjects).values(
        parsed.data.subjects.map((subject, position) => ({
          classId: parsedId.data,
          subject: subject.subject,
          summary: subject.summary || null,
          topics: linesFromText(subject.topics),
          position,
        })),
      );
    }
  });

  await writeAudit({
    userId: user.id,
    action: "syllabus_update",
    entity: "class",
    entityId: parsedId.data,
    summary: `Saved ${parsed.data.subjects.length} subjects for ${existing.name}`,
  });
  refresh();
  return { ok: true };
}

export async function moveClassAction(id: string, direction: -1 | 1): Promise<ClassResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Class not found." };

  await getDb().transaction(async (tx) => {
    const rows = await tx
      .select({ id: classes.id })
      .from(classes)
      .orderBy(asc(classes.position), asc(classes.createdAt));
    const index = rows.findIndex((row) => row.id === parsedId.data);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= rows.length) return;

    const order = rows.map((row) => row.id);
    [order[index], order[target]] = [order[target] as string, order[index] as string];
    for (const [position, classId] of order.entries()) {
      await tx.update(classes).set({ position }).where(eq(classes.id, classId));
    }
  });

  await writeAudit({
    userId: user.id,
    action: "class_reorder",
    entity: "class",
    entityId: parsedId.data,
    summary: "Changed class order",
  });
  refresh();
  return { ok: true };
}

export async function deleteClassAction(id: string): Promise<ClassResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Class not found." };

  const [row] = await getDb()
    .delete(classes)
    .where(eq(classes.id, parsedId.data))
    .returning({ name: classes.name });
  if (!row) return { ok: false, error: "Class not found." };

  await writeAudit({
    userId: user.id,
    action: "class_delete",
    entity: "class",
    entityId: parsedId.data,
    summary: `Deleted class ${row.name} with its fees and syllabus`,
  });
  refresh();
  return { ok: true };
}
