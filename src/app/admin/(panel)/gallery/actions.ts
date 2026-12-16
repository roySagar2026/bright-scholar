"use server";

import { randomUUID } from "node:crypto";
import { and, asc, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { galleryAlbums, galleryImages } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { uniqueIds } from "@/lib/gallery/utils";
import { slugify } from "@/lib/slug";
import { albumSchema } from "@/lib/validation/gallery";
import { mediaIdSchema } from "@/lib/validation/media";

export type AlbumResult = { ok: true; id?: string } | { ok: false; error: string };

const refresh = () => {
  revalidatePath("/admin/gallery");
  revalidatePath("/", "layout");
};

const errorCode = (error: unknown) =>
  (error as { code?: string })?.code ?? (error as { cause?: { code?: string } })?.cause?.code;

async function uniqueSlug(base: string, selfId: string): Promise<string> {
  const db = getDb();
  for (let attempt = 1; attempt < 50; attempt++) {
    const candidate = attempt === 1 ? base : `${base}-${attempt}`;
    const [taken] = await db
      .select({ id: galleryAlbums.id })
      .from(galleryAlbums)
      .where(and(eq(galleryAlbums.slug, candidate), ne(galleryAlbums.id, selfId)))
      .limit(1);
    if (!taken) return candidate;
  }
  return `${base}-${randomUUID().slice(0, 6)}`;
}

export async function createAlbumAction(): Promise<AlbumResult> {
  const user = await requireUser();
  const db = getDb();

  const [last] = await db
    .select({ value: sql<number>`coalesce(max(${galleryAlbums.position}), -1)` })
    .from(galleryAlbums);
  const [row] = await db
    .insert(galleryAlbums)
    .values({
      slug: `new-album-${randomUUID().slice(0, 6)}`,
      title: "New album",
      isVisible: false,
      position: (last?.value ?? -1) + 1,
    })
    .returning({ id: galleryAlbums.id });

  await writeAudit({
    userId: user.id,
    action: "album_create",
    entity: "album",
    entityId: row?.id,
    summary: "Added an album (hidden until published)",
  });
  refresh();
  return { ok: true, id: row?.id };
}

export async function saveAlbumAction(id: string, input: unknown): Promise<AlbumResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  const parsed = albumSchema.safeParse(input);
  if (!parsedId.success) return { ok: false, error: "Album not found." };
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const v = parsed.data;
  const photos = uniqueIds(v.photos);
  const db = getDb();

  const [existing] = await db
    .select()
    .from(galleryAlbums)
    .where(eq(galleryAlbums.id, parsedId.data))
    .limit(1);
  if (!existing) return { ok: false, error: "Album not found." };

  const slug = existing.slug.startsWith("new-album-")
    ? await uniqueSlug(slugify(v.title) || "album", existing.id)
    : existing.slug;

  try {
    await db.transaction(async (tx) => {
      await tx
        .update(galleryAlbums)
        .set({
          slug,
          title: v.title,
          description: v.description || null,
          coverId: v.coverId || null,
          isVisible: v.isVisible,
        })
        .where(eq(galleryAlbums.id, existing.id));

      await tx.delete(galleryImages).where(eq(galleryImages.albumId, existing.id));
      if (photos.length > 0) {
        await tx
          .insert(galleryImages)
          .values(photos.map((mediaId, position) => ({ albumId: existing.id, mediaId, position })));
      }
    });
  } catch (error) {
    const code = errorCode(error);
    if (code === "23503")
      return {
        ok: false,
        error: "One of the selected photos no longer exists. Reload the page and choose again.",
      };
    if (code === "23505")
      return {
        ok: false,
        error: "Another album already uses that address. Try a different title.",
      };
    console.error("Saving album failed", error);
    return { ok: false, error: "Could not save. Please try again." };
  }

  await writeAudit({
    userId: user.id,
    action: "album_update",
    entity: "album",
    entityId: existing.id,
    summary: `Saved album ${v.title} (${photos.length} photos)`,
  });
  refresh();
  return { ok: true };
}

export async function moveAlbumAction(id: string, direction: -1 | 1): Promise<AlbumResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Album not found." };

  await getDb().transaction(async (tx) => {
    const rows = await tx
      .select({ id: galleryAlbums.id })
      .from(galleryAlbums)
      .orderBy(asc(galleryAlbums.position), asc(galleryAlbums.createdAt));
    const index = rows.findIndex((row) => row.id === parsedId.data);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= rows.length) return;

    const order = rows.map((row) => row.id);
    [order[index], order[target]] = [order[target] as string, order[index] as string];
    for (const [position, albumId] of order.entries()) {
      await tx.update(galleryAlbums).set({ position }).where(eq(galleryAlbums.id, albumId));
    }
  });

  await writeAudit({
    userId: user.id,
    action: "album_reorder",
    entity: "album",
    entityId: parsedId.data,
    summary: "Changed album order",
  });
  refresh();
  return { ok: true };
}

export async function deleteAlbumAction(id: string): Promise<AlbumResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Album not found." };

  const [row] = await getDb()
    .delete(galleryAlbums)
    .where(eq(galleryAlbums.id, parsedId.data))
    .returning({ title: galleryAlbums.title });
  if (!row) return { ok: false, error: "Album not found." };

  await writeAudit({
    userId: user.id,
    action: "album_delete",
    entity: "album",
    entityId: parsedId.data,
    summary: `Deleted album ${row.title} (the photos stay in the Media library)`,
  });
  refresh();
  return { ok: true };
}
