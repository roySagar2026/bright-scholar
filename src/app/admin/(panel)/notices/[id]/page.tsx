import { desc, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { media, notices } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { toIstInputValue } from "@/lib/format";
import { toMediaItem } from "@/lib/media/service";
import { mediaIdSchema } from "@/lib/validation/media";
import { NoticeEditor } from "./notice-editor";

export const metadata = { title: "Edit notice" };

export default async function EditNoticePage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const parsedId = mediaIdSchema.safeParse((await params).id);
  if (!parsedId.success) notFound();

  const db = getDb();
  const [notice] = await db.select().from(notices).where(eq(notices.id, parsedId.data)).limit(1);
  if (!notice) notFound();

  const latest = await db.select().from(media).orderBy(desc(media.createdAt)).limit(200);
  const missing =
    notice.imageId && !latest.some((item) => item.id === notice.imageId) ? [notice.imageId] : [];
  const extra =
    missing.length > 0 ? await db.select().from(media).where(inArray(media.id, missing)) : [];

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/admin/notices"
          className="inline-flex min-h-11 items-center text-sm text-primary underline"
        >
          &larr; All notices
        </Link>
        <h1 className="font-display text-headline font-bold">{notice.title}</h1>
        {!notice.slug.startsWith("new-notice-") && notice.status === "published" && (
          <p className="text-sm text-muted-foreground">
            Page address:{" "}
            <a
              href={`/notices/${notice.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              /notices/{notice.slug}
            </a>
          </p>
        )}
      </header>

      <NoticeEditor
        noticeId={notice.id}
        defaults={{
          title: notice.title,
          excerpt: notice.excerpt ?? "",
          body: notice.body,
          imageId: notice.imageId ?? "",
          isPinned: notice.isPinned,
          status: notice.status,
          publishAt: notice.publishedAt ? toIstInputValue(notice.publishedAt) : "",
        }}
        mediaItems={[...latest, ...extra].map(toMediaItem)}
      />
    </div>
  );
}
