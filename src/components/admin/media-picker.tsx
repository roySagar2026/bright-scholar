"use client";

import { ImageIcon } from "lucide-react";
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

interface MediaPickerProps {
  label: string;
  value: string | null;
  onChange: (id: string | null) => void;
  items: MediaItem[];
  allowIcons?: boolean;
}

export function MediaPicker({
  label,
  value,
  onChange,
  items,
  allowIcons = false,
}: MediaPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = items.find((item) => item.id === value) ?? null;
  const choices = allowIcons ? items : items.filter((item) => item.mimeType !== ICON_MIME);

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex items-center gap-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border bg-muted">
          {selected ? (
            // eslint-disable-next-line @next/next/no-img-element -- thumbnails are already optimised
            <img
              src={selected.thumbUrl}
              alt={selected.altText}
              className="size-full object-contain"
            />
          ) : (
            <Icon icon={ImageIcon} className="text-muted-foreground" />
          )}
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              Choose
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>{label}</DialogTitle>
              <DialogDescription>Pick an image from the media library.</DialogDescription>
            </DialogHeader>
            {choices.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No images yet.{" "}
                <Link href="/admin/media" className="text-primary underline">
                  Upload one in the Media library
                </Link>
                .
              </p>
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {choices.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-label={`Use ${item.altText}`}
                      aria-pressed={item.id === value}
                      onClick={() => {
                        onChange(item.id);
                        setOpen(false);
                      }}
                      className="w-full overflow-hidden rounded-lg border-2 border-transparent hover:border-primary aria-pressed:border-primary"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- thumbnails are already optimised */}
                      <img
                        src={item.thumbUrl}
                        alt=""
                        className="aspect-[4/3] w-full bg-muted object-cover"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </DialogContent>
        </Dialog>

        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}
