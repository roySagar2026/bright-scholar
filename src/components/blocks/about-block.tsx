import { Check, GraduationCap } from "lucide-react";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import type { AboutData } from "@/lib/blocks/registry";
import { parseSimpleText } from "@/lib/blocks/simple-text";
import { CtaLink } from "./cta-link";
import type { BlockProps } from "./types";

export function AboutBlock({ data, images }: BlockProps<AboutData>) {
  const image = data.imageId ? images.get(data.imageId) : undefined;
  const paragraphs = parseSimpleText(data.body).map((node) =>
    node.type === "list" ? node.items.join("\n") : node.text,
  );

  return (
    <section className="bg-muted/60 section-y">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -bottom-4 -left-4 size-full rounded-t-full rounded-b-3xl bg-gold"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-3xl bg-secondary lg:aspect-[5/6]">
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
                <Icon icon={GraduationCap} className="size-24" />
              </div>
            )}
          </div>
          {data.callout && (
            <p className="absolute right-2 -bottom-6 max-w-[16rem] rounded-2xl bg-card px-5 py-3 font-display text-lg font-extrabold text-primary italic shadow-lift sm:-right-4">
              {data.callout}
            </p>
          )}
        </Reveal>

        <Reveal delay={0.1} className="space-y-5">
          {data.eyebrow && (
            <p className="flex items-center gap-3 text-sm font-semibold tracking-wide text-teal uppercase">
              <span aria-hidden="true" className="h-0.5 w-8 bg-teal" />
              {data.eyebrow}
            </p>
          )}
          <h2 className="font-display text-headline font-extrabold text-primary">{data.heading}</h2>

          {paragraphs.map((text, index) => (
            <p key={index} className="text-lg leading-relaxed whitespace-pre-line">
              {text}
            </p>
          ))}

          {data.bullets.length > 0 && (
            <ul className="space-y-3">
              {data.bullets.map((bullet, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-gold text-gold-foreground">
                    <Check aria-hidden="true" size={14} strokeWidth={3} />
                  </span>
                  <span>{bullet.text}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-2">
            <CtaLink href={data.ctaHref} label={data.ctaLabel} variant="primary" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
