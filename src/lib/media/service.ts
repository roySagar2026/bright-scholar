import "server-only";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { media } from "@/db/schema";
import { getStorage } from "@/lib/storage";
import { processImage } from "./process-image";
import type { MediaItem } from "./types";
import { mediaUrl, thumbKeyFor, thumbUrl } from "./urls";

type MediaRow = typeof media.$inferSelect;

export function toMediaItem(row: MediaRow): MediaItem {
  return {
    id: row.id,
    url: mediaUrl(row.storageKey),
    thumbUrl: thumbUrl(row.storageKey),
    altText: row.altText,
    fileName: row.fileName,
    width: row.width,
    height: row.height,
    sizeBytes: row.sizeBytes,
    createdAt: row.createdAt.toISOString(),
  };
}

function newKey(): string {
  const now = new Date();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `media/${now.getUTCFullYear()}/${month}/${randomUUID()}.webp`;
}

function safeFileName(name: string): string {
  return (
    path
      .basename(name)
      .replace(/[^\w.\- ]+/g, "_")
      .slice(0, 120) || "image"
  );
}

async function storeImage(input: Buffer) {
  const processed = await processImage(input);
  const key = newKey();
  const storage = getStorage();
  await storage.put(key, processed.full, "image/webp");
  await storage.put(thumbKeyFor(key), processed.thumb, "image/webp");
  return { key, processed };
}

async function deleteObjects(key: string) {
  const storage = getStorage();
  await Promise.allSettled([storage.delete(key), storage.delete(thumbKeyFor(key))]);
}

export async function createMedia(args: {
  data: Buffer;
  fileName: string;
  altText: string;
  userId: string;
}): Promise<MediaRow> {
  const { key, processed } = await storeImage(args.data);
  try {
    const [row] = await getDb()
      .insert(media)
      .values({
        storageKey: key,
        fileName: safeFileName(args.fileName),
        mimeType: "image/webp",
        sizeBytes: processed.full.length,
        width: processed.width,
        height: processed.height,
        altText: args.altText,
        createdBy: args.userId,
      })
      .returning();
    if (!row) throw new Error("Insert returned no row");
    return row;
  } catch (error) {
    await deleteObjects(key);
    throw error;
  }
}

export async function replaceMedia(id: string, data: Buffer): Promise<MediaRow | null> {
  const db = getDb();
  const [existing] = await db.select().from(media).where(eq(media.id, id)).limit(1);
  if (!existing) return null;

  const { key, processed } = await storeImage(data);
  try {
    const [row] = await db
      .update(media)
      .set({
        storageKey: key,
        sizeBytes: processed.full.length,
        width: processed.width,
        height: processed.height,
      })
      .where(eq(media.id, id))
      .returning();
    if (!row) throw new Error("Update returned no row");
    await deleteObjects(existing.storageKey);
    return row;
  } catch (error) {
    await deleteObjects(key);
    throw error;
  }
}

export type RemoveResult = { ok: true } | { ok: false; reason: "not_found" | "in_use" };

function isForeignKeyViolation(error: unknown): boolean {
  const code =
    (error as { code?: string })?.code ?? (error as { cause?: { code?: string } })?.cause?.code;
  return code === "23503";
}

export async function removeMedia(id: string): Promise<RemoveResult> {
  const db = getDb();
  const [existing] = await db.select().from(media).where(eq(media.id, id)).limit(1);
  if (!existing) return { ok: false, reason: "not_found" };

  try {
    await db.delete(media).where(eq(media.id, id));
  } catch (error) {
    if (isForeignKeyViolation(error)) return { ok: false, reason: "in_use" };
    throw error;
  }
  await deleteObjects(existing.storageKey);
  return { ok: true };
}
