import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import type { GalleryStripData } from "@/lib/blocks/registry";
import { CtaLink } from "./cta-link";
import { SectionHeading } from "./section-heading";
import type { BlockProps } from "./types";

export function GalleryStripBlock({ data, images }: BlockProps<GalleryStripData>) {
  const photos = data.photos.flatMap((id) => {
    const image = images.get(id);
    return image ? [{ id, image }] : [];
  });
  if (photos.length === 0) return null;

  return (
    <section className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {photos.map(({ id, image }, index) => (
            <li key={`${id}-${index}`} className="md:even:translate-y-6">
              <Reveal delay={(index % 4) * 0.06}>
                <div className="relative aspect-square overflow-hidden rounded-3xl bg-secondary shadow-soft">
                  <Image
                    src={image.url}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:hover:scale-105"
                  />
                </div>
              </Reveal>
            </li>
          ))}
        </ul>

        <div className="mt-14 text-center">
          <CtaLink href={data.ctaHref} label={data.ctaLabel} variant="primary" />
        </div>
      </div>
    </section>
  );
}
