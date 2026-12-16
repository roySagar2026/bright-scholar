import { Camera } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import type { GalleryAlbumsData } from "@/lib/blocks/registry";
import { getVisibleAlbums } from "@/lib/collections/gallery";
import { SectionHeading } from "./section-heading";

export async function GalleryAlbumsBlock({ data }: { data: GalleryAlbumsData }) {
  const albums = await getVisibleAlbums();

  return (
    <section className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        {albums.length === 0 ? (
          <p className="rounded-3xl border border-dashed p-12 text-center text-muted-foreground">
            Our photo albums are coming soon. Please check back shortly.
          </p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album, index) => (
              <li key={album.id}>
                <Reveal delay={(index % 3) * 0.07} className="h-full">
                  <Link
                    href={`/gallery/${album.slug}`}
                    className="group block overflow-hidden rounded-3xl border bg-card shadow-soft hover:shadow-lift motion-safe:transition motion-safe:hover:-translate-y-1"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                      {album.cover ? (
                        <Image
                          src={album.cover.url}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                          className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                        />
                      ) : (
                        <div className="grid size-full place-items-center bg-gradient-to-br from-secondary to-accent text-primary">
                          <Icon icon={Camera} className="size-16" />
                        </div>
                      )}
                      <span className="absolute top-3 right-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-gold-foreground">
                        {album.count} {album.count === 1 ? "photo" : "photos"}
                      </span>
                    </div>
                    <div className="space-y-1 p-5">
                      <h3 className="font-display text-xl font-extrabold text-primary">
                        {album.title}
                      </h3>
                      {album.description && (
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                          {album.description}
                        </p>
                      )}
                    </div>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
