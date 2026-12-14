"use client";

import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";

export interface TestimonialItem {
  id: string;
  name: string;
  relation: string | null;
  quote: string;
  rating: number | null;
  photo: { url: string; alt: string } | null;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function TestimonialsSlider({ items, label }: { items: TestimonialItem[]; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(items.length > 1);

  const sync = () => {
    const el = track.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  const scrollPage = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className="space-y-6">
      <ul
        ref={track}
        onScroll={sync}
        tabIndex={0}
        aria-label={`${label}: use the arrow keys or the buttons to see more`}
        className="flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, index) => (
          <li
            key={item.id}
            aria-label={`${index + 1} of ${items.length}`}
            className="shrink-0 basis-full snap-start lg:basis-[calc(50%-0.5rem)]"
          >
            <figure className="relative flex h-full flex-col gap-4 rounded-3xl border bg-card p-6 shadow-soft sm:p-8">
              <Icon icon={Quote} size="xl" className="absolute top-6 right-6 text-gold/70" />

              {item.rating !== null && item.rating > 0 && (
                <p className="flex gap-0.5" aria-hidden={false}>
                  <span className="sr-only">Rated {item.rating} out of 5</span>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      aria-hidden="true"
                      size={18}
                      strokeWidth={1.75}
                      className={i < (item.rating ?? 0) ? "fill-gold text-gold" : "text-border"}
                    />
                  ))}
                </p>
              )}

              <blockquote className="text-lg leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </blockquote>

              <figcaption className="mt-auto flex items-center gap-3 pt-2">
                {item.photo ? (
                  <Image
                    src={item.photo.url}
                    alt={item.photo.alt}
                    width={56}
                    height={56}
                    className="size-14 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="grid size-14 place-items-center rounded-full bg-secondary font-display text-lg font-bold text-primary"
                  >
                    {initials(item.name)}
                  </span>
                )}
                <span>
                  <span className="block font-display font-bold">{item.name}</span>
                  {item.relation && (
                    <span className="text-sm text-muted-foreground">{item.relation}</span>
                  )}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {items.length > 1 && (
        <div className="flex justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-12 rounded-full"
            aria-label="Previous testimonials"
            disabled={!canPrev}
            onClick={() => scrollPage(-1)}
          >
            <Icon icon={ChevronLeft} size="lg" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-12 rounded-full"
            aria-label="Next testimonials"
            disabled={!canNext}
            onClick={() => scrollPage(1)}
          >
            <Icon icon={ChevronRight} size="lg" />
          </Button>
        </div>
      )}
    </div>
  );
}
