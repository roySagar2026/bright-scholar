import { ArrowRight, Pin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import { getBlockImages } from "@/lib/blocks/images";
import type { NoticesListData } from "@/lib/blocks/registry";
import { getPublishedNotices } from "@/lib/collections/notices";
import { formatDateIst } from "@/lib/format";
import { CtaLink } from "./cta-link";
import { SectionHeading } from "./section-heading";

export async function NoticesBlock({ data }: { data: NoticesListData }) {
  const items = await getPublishedNotices(Number(data.count));
  const images = await getBlockImages(
    items.flatMap((item) => (item.imageId ? [item.imageId] : [])),
  );

  return (
    <section className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        {items.length === 0 ? (
          <p className="rounded-3xl border border-dashed p-12 text-center text-muted-foreground">
            There are no notices at the moment. Please check back soon.
          </p>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => {
              const image = item.imageId ? images.get(item.imageId) : undefined;
              const date = item.publishedAt ?? item.createdAt;
              return (
                <li key={item.id}>
                  <Reveal delay={(index % 3) * 0.07} className="h-full">
                    <Link
                      href={`/notices/${item.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-soft hover:shadow-lift motion-safe:transition motion-safe:hover:-translate-y-1"
                    >
                      {image && (
                        <div className="relative aspect-[16/9] overflow-hidden bg-secondary">
                          <Image
                            src={image.url}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 90vw"
                            className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col gap-2 p-5">
                        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                          {item.isPinned && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-gold-foreground">
                              <Pin aria-hidden="true" size={12} /> Pinned
                            </span>
                          )}
                          <time dateTime={date.toISOString()}>{formatDateIst(date)}</time>
                        </p>
                        <h3 className="font-display text-xl font-extrabold text-primary">
                          {item.title}
                        </h3>
                        {item.excerpt && (
                          <p className="line-clamp-3 text-sm text-muted-foreground">
                            {item.excerpt}
                          </p>
                        )}
                        <span className="mt-auto inline-flex min-h-11 items-center gap-1 pt-2 text-sm font-semibold text-primary">
                          Read more
                          <Icon
                            icon={ArrowRight}
                            size="sm"
                            className="group-hover:translate-x-1 motion-safe:transition"
                          />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-10 text-center">
          <CtaLink href={data.ctaHref} label={data.ctaLabel} variant="primary" />
        </div>
      </div>
    </section>
  );
}
