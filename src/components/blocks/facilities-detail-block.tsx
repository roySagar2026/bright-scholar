import { School } from "lucide-react";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import { getBlockImages } from "@/lib/blocks/images";
import type { FacilitiesDetailData } from "@/lib/blocks/registry";
import { toParagraphs } from "@/lib/blocks/simple-text";
import { getVisibleFacilities } from "@/lib/collections/queries";
import { cn } from "@/lib/utils";
import { getIcon } from "./icon-map";
import { SectionHeading } from "./section-heading";

export async function FacilitiesDetailBlock({ data }: { data: FacilitiesDetailData }) {
  const facilities = await getVisibleFacilities();
  if (facilities.length === 0) return null;

  const images = await getBlockImages(
    facilities.flatMap((item) => (item.imageId ? [item.imageId] : [])),
  );

  return (
    <section className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        <nav aria-label="Jump to a facility" className="mb-14 flex flex-wrap justify-center gap-2">
          {facilities.map((item) => (
            <a
              key={item.id}
              href={`#${item.slug}`}
              className="inline-flex min-h-11 items-center rounded-full bg-secondary px-5 font-semibold text-primary hover:bg-primary hover:text-primary-foreground motion-safe:transition-colors"
            >
              {item.name}
            </a>
          ))}
        </nav>

        <div className="space-y-16 lg:space-y-24">
          {facilities.map((item, index) => {
            const image = item.imageId ? images.get(item.imageId) : undefined;
            const paragraphs = toParagraphs(item.description ?? "");

            return (
              <Reveal key={item.id}>
                <article
                  id={item.slug}
                  className={cn(
                    "grid scroll-mt-28 items-center gap-8 lg:grid-cols-2 lg:gap-14",
                    index % 2 === 1 && "lg:[&>*:first-child]:order-2",
                  )}
                >
                  <div className="relative">
                    <div
                      aria-hidden="true"
                      className={cn(
                        "absolute -bottom-3 size-full rounded-3xl bg-gold/70",
                        index % 2 === 1 ? "-left-3" : "-right-3",
                      )}
                    />
                    <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-secondary">
                      {image ? (
                        <Image
                          src={image.url}
                          alt={image.alt}
                          fill
                          sizes="(min-width: 1024px) 45vw, 90vw"
                          className="object-cover"
                        />
                      ) : (
                        <div className="grid size-full place-items-center bg-gradient-to-br from-secondary to-accent text-primary">
                          <Icon icon={School} className="size-20" />
                        </div>
                      )}
                    </div>
                    <span
                      aria-hidden="true"
                      className="absolute top-4 left-4 grid size-14 place-items-center rounded-2xl bg-gold text-gold-foreground shadow-lift"
                    >
                      <Icon icon={getIcon(item.iconName)} size="lg" />
                    </span>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-display text-3xl font-extrabold text-primary">
                      {item.name}
                    </h3>
                    <p className="text-lg font-semibold text-teal">{item.summary}</p>
                    {paragraphs.map((text, paragraphIndex) => (
                      <p
                        key={paragraphIndex}
                        className="text-lg leading-relaxed whitespace-pre-line"
                      >
                        {text}
                      </p>
                    ))}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
