"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { media } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { removeMedia } from "@/lib/media/service";
import { altTextSchema, mediaIdSchema } from "@/lib/validation/media";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function updateAltTextAction(id: string, altText: string): Promise<ActionResult> {
  const user = await requireUser();

  const parsedId = mediaIdSchema.safeParse(id);
  const parsedAlt = altTextSchema.safeParse(altText);
  if (!parsedId.success) return { ok: false, error: "Image not found." };
  if (!parsedAlt.success) {
    return { ok: false, error: parsedAlt.error.issues[0]?.message ?? "Invalid description." };
  }

  const [row] = await getDb()
    .update(media)
    .set({ altText: parsedAlt.data })
    .where(eq(media.id, parsedId.data))
    .returning({ id: media.id });
  if (!row) return { ok: false, error: "Image not found." };

  await writeAudit({
    userId: user.id,
    action: "media_update",
    entity: "media",
    entityId: row.id,
    summary: "Changed alt text",
  });
  revalidatePath("/admin/media");
  return { ok: true };
}

export async function deleteMediaAction(id: string): Promise<ActionResult> {
  const user = await requireUser();

  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Image not found." };

  const result = await removeMedia(parsedId.data);
  if (!result.ok) {
    return {
      ok: false,
      error:
        result.reason === "in_use"
          ? "This image is in use on the site. Replace the file instead, or remove it from where it is used first."
          : "Image not found.",
    };
  }

  await writeAudit({
    userId: user.id,
    action: "media_delete",
    entity: "media",
    entityId: parsedId.data,
  });
  revalidatePath("/admin/media");
  return { ok: true };
}
