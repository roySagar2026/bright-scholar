import { asc, desc, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { galleryAlbums, galleryImages, media } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { toMediaItem } from "@/lib/media/service";
import { mediaIdSchema } from "@/lib/validation/media";
import { AlbumEditor } from "./album-editor";

export const metadata = { title: "Edit album" };

export default async function EditAlbumPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const parsedId = mediaIdSchema.safeParse((await params).id);
  if (!parsedId.success) notFound();

  const db = getDb();
  const [album] = await db
    .select()
    .from(galleryAlbums)
    .where(eq(galleryAlbums.id, parsedId.data))
    .limit(1);
  if (!album) notFound();

  const photoRows = await db
    .select({ mediaId: galleryImages.mediaId })
    .from(galleryImages)
    .where(eq(galleryImages.albumId, album.id))
    .orderBy(asc(galleryImages.position));
  const photoIds = photoRows.map((row) => row.mediaId);

  const latest = await db.select().from(media).orderBy(desc(media.createdAt)).limit(200);
  const extraIds = [...photoIds, ...(album.coverId ? [album.coverId] : [])].filter(
    (id) => !latest.some((item) => item.id === id),
  );
  const extra =
    extraIds.length > 0 ? await db.select().from(media).where(inArray(media.id, extraIds)) : [];

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/admin/gallery"
          className="inline-flex min-h-11 items-center text-sm text-primary underline"
        >
          &larr; All albums
        </Link>
        <h1 className="font-display text-headline font-bold">{album.title}</h1>
        {!album.slug.startsWith("new-album-") && (
          <p className="text-sm text-muted-foreground">
            Page address:{" "}
            <a
              href={`/gallery/${album.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              /gallery/{album.slug}
            </a>
          </p>
        )}
      </header>

      <AlbumEditor
        albumId={album.id}
        defaults={{
          title: album.title,
          description: album.description ?? "",
          coverId: album.coverId ?? "",
          isVisible: album.isVisible,
          photos: photoIds,
        }}
        mediaItems={[...latest, ...extra].map(toMediaItem)}
      />
    </div>
  );
}
