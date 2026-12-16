import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { galleryAlbums, galleryImages } from "@/db/schema";
import { getBlockImages } from "@/lib/blocks/images";
import type { SiteImage } from "@/lib/site/types";

export interface AlbumSummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  count: number;
  cover: SiteImage | null;
}

/** Visible albums that have at least one photo, in display order. Errors return an empty list. */
export const getVisibleAlbums = cache(async (): Promise<AlbumSummary[]> => {
  try {
    const db = getDb();
    const albums = await db
      .select()
      .from(galleryAlbums)
      .where(eq(galleryAlbums.isVisible, true))
      .orderBy(asc(galleryAlbums.position));
    if (albums.length === 0) return [];

    const photos = await db
      .select({ albumId: galleryImages.albumId, mediaId: galleryImages.mediaId })
      .from(galleryImages)
      .where(
        inArray(
          galleryImages.albumId,
          albums.map((album) => album.id),
        ),
      )
      .orderBy(asc(galleryImages.position));

    const counts = new Map<string, number>();
    const firstPhoto = new Map<string, string>();
    for (const photo of photos) {
      counts.set(photo.albumId, (counts.get(photo.albumId) ?? 0) + 1);
      if (!firstPhoto.has(photo.albumId)) firstPhoto.set(photo.albumId, photo.mediaId);
    }

    const coverIds = albums.flatMap((album) => {
      const id = album.coverId ?? firstPhoto.get(album.id);
      return id ? [id] : [];
    });
    const images = await getBlockImages(coverIds);

    return albums
      .filter((album) => (counts.get(album.id) ?? 0) > 0)
      .map((album) => {
        const coverId = album.coverId ?? firstPhoto.get(album.id);
        return {
          id: album.id,
          slug: album.slug,
          title: album.title,
          description: album.description,
          count: counts.get(album.id) ?? 0,
          cover: coverId ? (images.get(coverId) ?? null) : null,
        };
      });
  } catch (error) {
    console.error("Failed to load albums", error);
    return [];
  }
});

export interface AlbumPhoto {
  id: string;
  url: string;
  alt: string;
}

export const getAlbumBySlug = cache(async (slug: string) => {
  try {
    const db = getDb();
    const [album] = await db
      .select()
      .from(galleryAlbums)
      .where(eq(galleryAlbums.slug, slug))
      .limit(1);
    if (!album || !album.isVisible) return null;

    const rows = await db
      .select({ mediaId: galleryImages.mediaId })
      .from(galleryImages)
      .where(eq(galleryImages.albumId, album.id))
      .orderBy(asc(galleryImages.position));

    const images = await getBlockImages(rows.map((row) => row.mediaId));
    const photos: AlbumPhoto[] = rows.flatMap((row) => {
      const image = images.get(row.mediaId);
      return image ? [{ id: row.mediaId, url: image.url, alt: image.alt }] : [];
    });

    return { album, photos };
  } catch (error) {
    console.error("Failed to load album", error);
    return null;
  }
});
