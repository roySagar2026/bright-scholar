import { GraduationCap } from "lucide-react";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import type { HeroData } from "@/lib/blocks/registry";
import { CtaLink } from "./cta-link";
import type { BlockProps } from "./types";

function Swash() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 14"
      preserveAspectRatio="none"
      className="absolute -bottom-3 left-0 h-3 w-3/5 text-gold"
    >
      <path
        d="M2 10 C 70 2, 150 2, 298 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeroBlock({ data, images }: BlockProps<HeroData>) {
  const image = data.imageId ? images.get(data.imageId) : undefined;

  return (
    <section className="relative isolate overflow-hidden bg-primary text-primary-foreground">
      <div
        aria-hidden="true"
        className="absolute -top-28 -left-28 -z-10 size-[28rem] rounded-full bg-gold/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 [background-image:radial-gradient(circle,#fff_1px,transparent_1px)] [background-size:22px_22px] opacity-[0.07]"
      />

      <div className="container-page grid items-center gap-12 pt-12 pb-28 lg:grid-cols-[1.15fr_0.85fr] lg:pt-20 lg:pb-36">
        <div className="space-y-6">
          {data.eyebrow && (
            <Reveal>
              <p className="flex items-center gap-3 text-sm font-semibold tracking-wide text-gold uppercase">
                <span aria-hidden="true" className="h-0.5 w-8 bg-gold" />
                {data.eyebrow}
              </p>
            </Reveal>
          )}

          <Reveal delay={0.05}>
            <h1 className="font-display text-display font-extrabold">
              {data.headline}
              {data.highlight && (
                <span className="relative mt-2 block w-fit pb-3 text-gold">
                  {data.highlight}
                  <Swash />
                </span>
              )}
            </h1>
          </Reveal>

          {data.text && (
            <Reveal delay={0.1}>
              <p className="max-w-xl text-lg leading-relaxed text-primary-foreground/90">
                {data.text}
              </p>
            </Reveal>
          )}

          <Reveal delay={0.15} className="flex flex-wrap gap-3 pt-2">
            <CtaLink href={data.primaryHref} label={data.primaryLabel} variant="gold" />
            <CtaLink
              href={data.secondaryHref}
              label={data.secondaryLabel}
              variant="outline-light"
            />
          </Reveal>
        </div>

        <Reveal delay={0.15} className="relative mx-auto w-full max-w-sm lg:max-w-md">
          <div
            aria-hidden="true"
            className="absolute -right-4 -bottom-4 size-full rounded-t-full rounded-b-3xl border-2 border-gold"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-3xl bg-secondary">
            {image ? (
              <Image
                src={image.url}
                alt={image.alt}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
              />
            ) : (
              <div className="grid size-full place-items-center bg-gradient-to-br from-primary/70 to-teal text-white/90">
                <Icon icon={GraduationCap} className="size-24" />
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
