"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { type FocusEvent, useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { wrapIndex } from "@/lib/gallery/utils";
import { cn } from "@/lib/utils";

export interface Slide {
  id: string;
  url: string;
  alt: string;
}

interface PhotoSliderProps {
  slides: Slide[];
  caption: string;
  autoplay: boolean;
  label: string;
  priority?: boolean;
}

const INTERVAL_MS = 5000;
const MAX_DOTS = 8;

const controlClass =
  "bg-background/90 text-primary hover:bg-background grid size-11 place-items-center rounded-full shadow-soft";

export function PhotoSlider({
  slides,
  caption,
  autoplay,
  label,
  priority = false,
}: PhotoSliderProps) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoplay);
  const [engaged, setEngaged] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const running = playing && !engaged && !reduced && count > 1;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setIndex((i) => wrapIndex(i + 1, count)), INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [running, count]);

  const go = (next: number) => setIndex(wrapIndex(next, count));

  const isNear = (i: number) => {
    const gap = Math.abs(i - index);
    return Math.min(gap, count - gap) <= 1;
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setEngaged(false);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setEngaged(true)}
      onMouseLeave={() => setEngaged(false)}
      onFocusCapture={() => setEngaged(true)}
      onBlurCapture={onBlur}
      className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-secondary shadow-lift sm:aspect-[16/7]"
    >
      <div aria-live={running ? "off" : "polite"} className="absolute inset-0">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
            className={cn(
              "absolute inset-0 motion-safe:transition-opacity motion-safe:duration-700",
              i === index ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            {isNear(i) && (
              <Image
                src={slide.url}
                alt={slide.alt}
                fill
                priority={priority && i === 0}
                sizes="(min-width: 1280px) 1200px, 100vw"
                className="object-cover"
              />
            )}
          </div>
        ))}
      </div>

      {caption && (
        <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 pt-16 pb-16 font-display text-xl font-bold text-white sm:px-8 sm:pb-6 sm:text-2xl">
          {caption}
        </p>
      )}

      {count > 1 && (
        <>
          <div className="absolute right-3 bottom-3 flex items-center gap-2">
            <button
              type="button"
              className={controlClass}
              aria-label="Previous photo"
              onClick={() => go(index - 1)}
            >
              <Icon icon={ChevronLeft} size="lg" />
            </button>
            {autoplay && (
              <button
                type="button"
                className={controlClass}
                aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                aria-pressed={!playing}
                onClick={() => setPlaying((value) => !value)}
              >
                <Icon icon={playing ? Pause : Play} size="md" />
              </button>
            )}
            <button
              type="button"
              className={controlClass}
              aria-label="Next photo"
              onClick={() => go(index + 1)}
            >
              <Icon icon={ChevronRight} size="lg" />
            </button>
          </div>

          {count > MAX_DOTS ? (
            <p className="absolute bottom-3 left-3 rounded-full bg-black/60 px-4 py-2 text-sm font-semibold text-white sm:left-5">
              {index + 1} / {count}
            </p>
          ) : (
            <div className="absolute bottom-3 left-3 flex items-center sm:left-5">
              {slides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                  className="grid size-11 place-items-center"
                >
                  <span
                    className={cn(
                      "block h-2.5 rounded-full motion-safe:transition-all",
                      i === index ? "w-7 bg-gold" : "w-2.5 bg-white/80",
                    )}
                  />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
