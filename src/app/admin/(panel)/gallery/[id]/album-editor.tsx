"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { MediaMultiPicker } from "@/components/admin/media-multi-picker";
import { MediaPicker } from "@/components/admin/media-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MediaItem } from "@/lib/media/types";
import { type AlbumInput, albumSchema } from "@/lib/validation/gallery";
import { saveAlbumAction } from "../actions";

interface AlbumEditorProps {
  albumId: string;
  defaults: AlbumInput;
  mediaItems: MediaItem[];
}

export function AlbumEditor({ albumId, defaults, mediaItems }: AlbumEditorProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<AlbumInput>({ resolver: zodResolver(albumSchema), defaultValues: defaults });

  const onSubmit = handleSubmit((values) => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveAlbumAction(albumId, values);
      if (!result.ok) return setStatus({ type: "error", text: result.error });
      reset(values);
      setStatus({ type: "success", text: "Saved. The Gallery is updated." });
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 pb-24">
      <section className="space-y-5 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
        <h2 className="font-display text-xl font-bold">Album details</h2>

        <div className="space-y-2">
          <Label htmlFor="album-title">Title</Label>
          <Input id="album-title" {...register("title")} />
          {errors.title && (
            <p role="alert" className="text-sm text-destructive">
              {errors.title.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="album-description">Description (optional)</Label>
          <textarea
            id="album-description"
            rows={3}
            className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...register("description")}
          />
          {errors.description && (
            <p role="alert" className="text-sm text-destructive">
              {errors.description.message}
            </p>
          )}
        </div>

        <Controller
          control={control}
          name="coverId"
          render={({ field }) => (
            <div className="space-y-1">
              <MediaPicker
                label="Cover photo"
                value={field.value || null}
                onChange={(id) => field.onChange(id ?? "")}
                items={mediaItems}
              />
              <p className="text-xs text-muted-foreground">
                Optional. If you don&apos;t choose one, the first photo is used.
              </p>
            </div>
          )}
        />

        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" {...register("isVisible")} /> Show this album on
          the website
        </label>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
        <h2 className="font-display text-xl font-bold">Photos</h2>
        <Controller
          control={control}
          name="photos"
          render={({ field }) => (
            <MediaMultiPicker
              label="Album photos"
              value={field.value}
              onChange={field.onChange}
              items={mediaItems}
              max={60}
            />
          )}
        />
        {errors.photos?.message && (
          <p role="alert" className="text-sm text-destructive">
            {errors.photos.message}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Use the arrows to set the order. Each photo&apos;s caption is its alt text, which you can
          edit in the Media library.
        </p>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-3 backdrop-blur lg:left-64">
        <div className="container-page flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending || !isDirty}>
            {pending ? "Saving..." : "Save album"}
          </Button>
          {status && (
            <p
              role={status.type === "error" ? "alert" : "status"}
              className={status.type === "error" ? "text-sm text-destructive" : "text-sm text-teal"}
            >
              {status.text}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
