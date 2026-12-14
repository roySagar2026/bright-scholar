import { BookOpen } from "lucide-react";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import type { CtaBannerData } from "@/lib/blocks/registry";
import { CtaLink } from "./cta-link";
import type { BlockProps } from "./types";

export function CtaBannerBlock({ data, images }: BlockProps<CtaBannerData>) {
  const image = data.imageId ? images.get(data.imageId) : undefined;

  return (
    <section className="relative isolate overflow-hidden bg-primary text-primary-foreground">
      <div
        aria-hidden="true"
        className="absolute -right-20 -bottom-24 -z-10 size-96 rounded-full bg-gold/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 [background-image:radial-gradient(circle,#fff_1px,transparent_1px)] [background-size:22px_22px] opacity-[0.07]"
      />

      <div className="container-page grid items-center gap-8 py-12 md:grid-cols-[1.2fr_0.8fr] lg:py-16">
        <Reveal className="space-y-4">
          {data.badge && (
            <span className="inline-block rounded-full bg-gold px-4 py-1 text-xs font-bold tracking-wide text-gold-foreground uppercase">
              {data.badge}
            </span>
          )}
          <h2 className="font-display text-headline font-extrabold">{data.heading}</h2>
          {data.text && <p className="max-w-xl text-lg text-primary-foreground/90">{data.text}</p>}
          <div className="pt-2">
            <CtaLink href={data.buttonHref} label={data.buttonLabel} variant="gold" />
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto w-full max-w-sm md:max-w-none">
          {image ? (
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl ring-4 ring-gold/70">
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes="(min-width: 768px) 35vw, 90vw"
                className="object-cover"
              />
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="grid aspect-[4/3] place-items-center rounded-3xl border-2 border-dashed border-gold/50"
            >
              <Icon icon={BookOpen} className="size-24 text-gold" />
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
