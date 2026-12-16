import { asc, count } from "drizzle-orm";
import { getDb } from "@/db";
import { galleryAlbums, galleryImages } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { GalleryManager } from "./gallery-manager";

export const metadata = { title: "Gallery" };

export default async function GalleryAdminPage() {
  await requireUser();
  const db = getDb();

  const [albums, counts] = await Promise.all([
    db
      .select()
      .from(galleryAlbums)
      .orderBy(asc(galleryAlbums.position), asc(galleryAlbums.createdAt)),
    db
      .select({ albumId: galleryImages.albumId, total: count() })
      .from(galleryImages)
      .groupBy(galleryImages.albumId),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Gallery</h1>
        <p className="text-muted-foreground">
          Photo albums for the Gallery page. Photos come from the Media library, and a photo&apos;s
          alt text is used as its caption.
        </p>
      </header>
      <GalleryManager
        rows={albums.map((album) => ({
          id: album.id,
          title: album.title,
          isVisible: album.isVisible,
          photoCount: counts.find((c) => c.albumId === album.id)?.total ?? 0,
        }))}
      />
    </div>
  );
}
