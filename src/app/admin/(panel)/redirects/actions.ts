"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { galleryAlbums, notices, pages, redirects } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { findRuleProblem, normalizePath } from "@/lib/redirects/paths";
import { mediaIdSchema } from "@/lib/validation/media";
import { redirectSchema } from "@/lib/validation/redirects";

export type RedirectResult = { ok: true } | { ok: false; error: string };

const refresh = (fromPath?: string) => {
  revalidatePath("/admin/redirects");
  if (fromPath) revalidatePath(fromPath);
};

async function isLiveAddress(path: string): Promise<boolean> {
  const db = getDb();

  const [page] = await db
    .select({ id: pages.id })
    .from(pages)
    .where(and(eq(pages.slug, path.replace(/^\//, "")), eq(pages.status, "published")))
    .limit(1);
  if (page) return true;

  const noticeSlug = /^\/notices\/([^/]+)$/.exec(path)?.[1];
  if (noticeSlug) {
    const [row] = await db
      .select({ id: notices.id })
      .from(notices)
      .where(and(eq(notices.slug, noticeSlug), eq(notices.status, "published")))
      .limit(1);
    if (row) return true;
  }

  const albumSlug = /^\/gallery\/([^/]+)$/.exec(path)?.[1];
  if (albumSlug) {
    const [row] = await db
      .select({ id: galleryAlbums.id })
      .from(galleryAlbums)
      .where(and(eq(galleryAlbums.slug, albumSlug), eq(galleryAlbums.isVisible, true)))
      .limit(1);
    if (row) return true;
  }

  return false;
}

export async function createRedirectAction(input: unknown): Promise<RedirectResult> {
  const user = await requireUser();
  const parsed = redirectSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const fromPath = normalizePath(parsed.data.fromPath);
  const candidate = {
    fromPath,
    toPath: parsed.data.toPath,
    statusCode: Number(parsed.data.statusCode),
  };

  const db = getDb();
  const existing = await db
    .select({
      fromPath: redirects.fromPath,
      toPath: redirects.toPath,
      statusCode: redirects.statusCode,
    })
    .from(redirects)
    .orderBy(desc(redirects.createdAt))
    .limit(1000);

  const problem = findRuleProblem(existing, candidate);
  if (problem) return { ok: false, error: problem };

  if (await isLiveAddress(fromPath)) {
    return {
      ok: false,
      error:
        "That address is a live page right now, so the redirect would never run. Unpublish or rename the page first.",
    };
  }

  try {
    await db.insert(redirects).values(candidate);
  } catch (error) {
    const code =
      (error as { code?: string })?.code ?? (error as { cause?: { code?: string } })?.cause?.code;
    if (code === "23505")
      return { ok: false, error: "A redirect from this address already exists." };
    console.error("Saving redirect failed", error);
    return { ok: false, error: "Could not save. Please try again." };
  }

  await writeAudit({
    userId: user.id,
    action: "redirect_create",
    entity: "redirect",
    summary: `${fromPath} to ${candidate.toPath} (${candidate.statusCode === 301 ? "permanent" : "temporary"})`,
  });
  refresh(fromPath);
  return { ok: true };
}

export async function toggleRedirectAction(id: string): Promise<RedirectResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Redirect not found." };

  const db = getDb();
  const [row] = await db.select().from(redirects).where(eq(redirects.id, parsedId.data)).limit(1);
  if (!row) return { ok: false, error: "Redirect not found." };

  if (!row.isActive) {
    const others = await db
      .select({
        fromPath: redirects.fromPath,
        toPath: redirects.toPath,
        statusCode: redirects.statusCode,
      })
      .from(redirects)
      .where(eq(redirects.isActive, true));
    const problem = findRuleProblem(others, {
      fromPath: row.fromPath,
      toPath: row.toPath,
      statusCode: row.statusCode,
    });
    if (problem) return { ok: false, error: problem };
  }

  await db.update(redirects).set({ isActive: !row.isActive }).where(eq(redirects.id, row.id));
  await writeAudit({
    userId: user.id,
    action: "redirect_toggle",
    entity: "redirect",
    entityId: row.id,
    summary: `${row.fromPath} turned ${row.isActive ? "off" : "on"}`,
  });
  refresh(row.fromPath);
  return { ok: true };
}

export async function deleteRedirectAction(id: string): Promise<RedirectResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Redirect not found." };

  const [row] = await getDb().delete(redirects).where(eq(redirects.id, parsedId.data)).returning();
  if (!row) return { ok: false, error: "Redirect not found." };

  await writeAudit({
    userId: user.id,
    action: "redirect_delete",
    entity: "redirect",
    entityId: row.id,
    summary: `Deleted redirect ${row.fromPath} to ${row.toPath}`,
  });
  refresh(row.fromPath);
  return { ok: true };
}
