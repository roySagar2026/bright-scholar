import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumGallery } from "@/components/gallery/album-gallery";
import { getAlbumBySlug } from "@/lib/collections/gallery";
import { buildMetadata } from "@/lib/seo/metadata";
import { redirectIfRuleExists } from "@/lib/redirects/apply";
import { JsonLd } from "@/components/seo/json-ld";
import { getAlbumGraph } from "@/lib/jsonld/page-graph";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ album: string }> };

const isValidSlug = (slug: string) => /^[a-z0-9-]+$/.test(slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).album;
  const data = isValidSlug(slug) ? await getAlbumBySlug(slug) : null;
  if (!data) return {};

  const cover = data.photos.find((photo) => photo.id === data.album.coverId) ?? data.photos[0];
  return buildMetadata({
    path: `/gallery/${slug}`,
    title: data.album.title,
    description: data.album.description ?? `Photos from ${data.album.title}.`,
    imageUrl: cover?.url,
  });
}

export default async function AlbumPage({ params }: Props) {
  const slug = (await params).album;
  const data = isValidSlug(slug) ? await getAlbumBySlug(slug) : null;
  if (!data) {
    await redirectIfRuleExists(`/gallery/${slug}`);
    notFound();
  }
  const { album, photos } = data;
  const graph = await getAlbumGraph(album.title, slug, album.description);

  return (
    <>
      <JsonLd data={graph} />
      <div className="border-b bg-secondary/60">
        <div className="container-page space-y-3 py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="text-sm">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="inline-flex min-h-11 items-center text-primary underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/gallery"
                  className="inline-flex min-h-11 items-center text-primary underline"
                >
                  Gallery
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-muted-foreground">
                {album.title}
              </li>
            </ol>
          </nav>
          <h1 className="font-display text-headline font-extrabold text-primary">{album.title}</h1>
          {album.description && (
            <p className="max-w-2xl text-lg text-muted-foreground">{album.description}</p>
          )}
        </div>
      </div>

      <section className="container-page section-y">
        {photos.length === 0 ? (
          <p className="text-muted-foreground">This album has no photos yet.</p>
        ) : (
          <AlbumGallery photos={photos} albumTitle={album.title} />
        )}
      </section>
    </>
  );
}
