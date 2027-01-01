"use client";

import { ArrowDown, ArrowUp, ImageIcon, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ICON_MIME, type MediaItem } from "@/lib/media/types";

interface MediaMultiPickerProps {
  label: string;
  value: string[];
  onChange: (ids: string[]) => void;
  items: MediaItem[];
  max: number;
}

export function MediaMultiPicker({ label, value, onChange, items, max }: MediaMultiPickerProps) {
  const [open, setOpen] = useState(false);
  const byId = new Map(items.map((item) => [item.id, item]));
  const full = value.length >= max;
  const choices = items.filter((item) => item.mimeType !== ICON_MIME);

  const toggle = (id: string) => {
    if (value.includes(id)) return onChange(value.filter((v) => v !== id));
    if (!full) onChange([...value, id]);
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    const [item] = next.splice(index, 1);
    if (item) next.splice(target, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">
        {label}{" "}
        <span className="font-normal text-muted-foreground">
          ({value.length} of {max})
        </span>
      </p>

      {value.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          No photos chosen yet. This section stays hidden until you add at least one.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {value.map((id, index) => {
            const item = byId.get(id);
            return (
              <li key={`${id}-${index}`} className="space-y-2 rounded-lg border bg-card p-2">
                <div className="grid aspect-square place-items-center overflow-hidden rounded-md bg-muted">
                  {item ? (
                    // eslint-disable-next-line @next/next/no-img-element -- thumbnails are already optimised
                    <img
                      src={item.thumbUrl}
                      alt={item.altText}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className="p-2 text-center text-xs text-muted-foreground">
                      Image no longer exists
                    </span>
                  )}
                </div>
                <div className="flex justify-between gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-11"
                    aria-label={`Move photo ${index + 1} earlier`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <Icon icon={ArrowUp} size="sm" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-11"
                    aria-label={`Move photo ${index + 1} later`}
                    disabled={index === value.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <Icon icon={ArrowDown} size="sm" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-11"
                    aria-label={`Remove photo ${index + 1}`}
                    onClick={() => onChange(value.filter((_, i) => i !== index))}
                  >
                    <Icon icon={X} size="sm" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button type="button" variant="outline" size="sm" disabled={full && !open}>
            <Icon icon={Plus} size="sm" /> Add photos
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{label}</DialogTitle>
            <DialogDescription>
              Tap photos to add or remove them ({value.length} of {max} chosen). Close this window
              when you are done.
            </DialogDescription>
          </DialogHeader>
          {choices.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No images yet.{" "}
              <Link href="/admin/media" className="text-primary underline">
                Upload some in the Media library
              </Link>
              .
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {choices.map((item) => {
                const chosen = value.includes(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={chosen}
                      aria-label={`${chosen ? "Remove" : "Add"} ${item.altText}`}
                      disabled={!chosen && full}
                      onClick={() => toggle(item.id)}
                      className="relative w-full overflow-hidden rounded-lg border-2 border-transparent hover:border-primary disabled:opacity-40 aria-pressed:border-primary"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- thumbnails are already optimised */}
                      <img
                        src={item.thumbUrl}
                        alt=""
                        className="aspect-square w-full bg-muted object-cover"
                      />
                      {chosen && (
                        <span className="absolute top-2 right-2 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                          Added
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </DialogContent>
      </Dialog>
      {value.length === 0 && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Icon icon={ImageIcon} size="sm" /> Photos come from the Media library.
        </p>
      )}
    </div>
  );
}
