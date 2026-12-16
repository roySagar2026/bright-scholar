"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { type KeyboardEvent, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { wrapIndex } from "@/lib/gallery/utils";

export interface GalleryPhoto {
  id: string;
  url: string;
  alt: string;
}

const roundButton =
  "grid size-12 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25";

export function AlbumGallery({
  photos,
  albumTitle,
}: {
  photos: GalleryPhoto[];
  albumTitle: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : (photos[index] ?? null);

  const open = (position: number) => {
    setIndex(position);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = (delta: number) =>
    setIndex((value) => (value === null ? value : wrapIndex(value + delta, photos.length)));

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  };

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, position) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => open(position)}
              aria-label={`Open photo ${position + 1} of ${photos.length}: ${photo.alt}`}
              className="group relative block aspect-square w-full overflow-hidden rounded-2xl bg-secondary"
            >
              <Image
                src={photo.url}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={`${albumTitle} photo viewer`}
        onClose={() => setIndex(null)}
        onKeyDown={onKeyDown}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-black/90 p-0 text-white backdrop:bg-black/80"
      >
        {current && (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-3 sm:p-6">
            <div className="flex w-full max-w-5xl items-center justify-between">
              <button
                type="button"
                onClick={close}
                aria-label="Close photo viewer"
                className={roundButton}
              >
                <Icon icon={X} size="lg" />
              </button>
              <p aria-live="polite" className="text-sm font-semibold">
                Photo {(index ?? 0) + 1} of {photos.length}
              </p>
            </div>

            <div className="relative min-h-0 w-full max-w-5xl flex-1">
              <Image
                key={current.id}
                src={current.url}
                alt={current.alt}
                fill
                sizes="100vw"
                priority
                className="object-contain"
              />
            </div>

            <p className="max-w-3xl text-center text-sm sm:text-base">{current.alt}</p>

            {photos.length > 1 && (
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photo"
                  className={roundButton}
                >
                  <Icon icon={ChevronLeft} size="lg" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photo"
                  className={roundButton}
                >
                  <Icon icon={ChevronRight} size="lg" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
