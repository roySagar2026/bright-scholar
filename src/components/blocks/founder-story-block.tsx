import { UserRound } from "lucide-react";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import type { FounderStoryData } from "@/lib/blocks/registry";
import { toParagraphs } from "@/lib/blocks/simple-text";
import type { BlockProps } from "./types";

export function FounderStoryBlock({ data, images }: BlockProps<FounderStoryData>) {
  const image = data.imageId ? images.get(data.imageId) : undefined;

  return (
    <section className="section-y">
      <div className="container-page grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <Reveal className="space-y-5">
          {data.eyebrow && (
            <p className="flex items-center gap-3 text-sm font-semibold tracking-wide text-teal uppercase">
              <span aria-hidden="true" className="h-0.5 w-8 bg-teal" />
              {data.eyebrow}
            </p>
          )}
          <h2 className="font-display text-headline font-extrabold text-primary">{data.heading}</h2>

          {toParagraphs(data.body).map((text, index) => (
            <p key={index} className="text-lg leading-relaxed whitespace-pre-line">
              {text}
            </p>
          ))}

          {data.purposeText && (
            <aside className="mt-2 rounded-2xl border-l-4 border-l-gold bg-secondary/70 p-5">
              {data.purposeTitle && (
                <h3 className="font-display text-lg font-bold text-primary">{data.purposeTitle}</h3>
              )}
              <p className="mt-1">{data.purposeText}</p>
            </aside>
          )}
        </Reveal>

        <Reveal delay={0.1} className="relative mx-auto w-full max-w-sm lg:max-w-md">
          <div
            aria-hidden="true"
            className="absolute -bottom-4 -left-4 size-full rounded-t-full rounded-b-3xl border-2 border-gold"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-3xl bg-secondary">
            {image ? (
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 35vw, 90vw"
                className="object-cover"
              />
            ) : (
              <div className="grid size-full place-items-center bg-gradient-to-br from-secondary to-accent text-primary">
                <Icon icon={UserRound} className="size-24" />
              </div>
            )}
          </div>
          {(data.founderName || data.founderRole) && (
            <p className="absolute right-2 -bottom-6 rounded-2xl bg-card px-5 py-3 shadow-lift sm:-right-4">
              {data.founderName && (
                <span className="block font-display font-bold text-primary">
                  {data.founderName}
                </span>
              )}
              {data.founderRole && (
                <span className="text-sm text-muted-foreground">{data.founderRole}</span>
              )}
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}
