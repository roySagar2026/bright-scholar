"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { MediaPicker } from "@/components/admin/media-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MediaItem } from "@/lib/media/types";
import { type NoticeInput, noticeSchema } from "@/lib/validation/notices";
import { saveNoticeAction } from "../actions";

const controlClass =
  "border-input bg-background w-full rounded-md border px-3 text-sm focus-visible:outline-2";

export function NoticeEditor({
  noticeId,
  defaults,
  mediaItems,
}: {
  noticeId: string;
  defaults: NoticeInput;
  mediaItems: MediaItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<NoticeInput>({ resolver: zodResolver(noticeSchema), defaultValues: defaults });
  const statusField = useWatch({ control, name: "status" });
  const publishing = statusField === "published";

  const onSubmit = handleSubmit((values) => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveNoticeAction(noticeId, values);
      if (!result.ok) return setStatus({ type: "error", text: result.error });
      reset(values);
      setStatus({
        type: "success",
        text:
          values.status === "published"
            ? "Saved. Published notices appear within the hour, or right away after a refresh."
            : "Draft saved.",
      });
      router.refresh();
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 pb-24">
      <section className="space-y-5 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
        <h2 className="font-display text-xl font-bold">Notice</h2>

        <div className="space-y-2">
          <Label htmlFor="notice-title">Title</Label>
          <Input id="notice-title" {...register("title")} />
          {errors.title && (
            <p role="alert" className="text-sm text-destructive">
              {errors.title.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="notice-excerpt">Short summary (shown on the cards)</Label>
          <Input id="notice-excerpt" {...register("excerpt")} />
          {errors.excerpt && (
            <p role="alert" className="text-sm text-destructive">
              {errors.excerpt.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="notice-body">Text</Label>
          <textarea
            id="notice-body"
            rows={10}
            className={`${controlClass} min-h-48 py-2`}
            {...register("body")}
          />
          <p className="text-xs text-muted-foreground">
            Blank line = new paragraph. Start lines with - for bullets. Use ## for a sub-heading.
          </p>
          {errors.body && (
            <p role="alert" className="text-sm text-destructive">
              {errors.body.message}
            </p>
          )}
        </div>

        <Controller
          control={control}
          name="imageId"
          render={({ field }) => (
            <MediaPicker
              label="Photo (optional)"
              value={field.value || null}
              onChange={(id) => field.onChange(id ?? "")}
              items={mediaItems}
            />
          )}
        />
      </section>

      <section className="space-y-5 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
        <h2 className="font-display text-xl font-bold">Publishing</h2>

        <div className="space-y-2">
          <Label htmlFor="notice-status">Status</Label>
          <select
            id="notice-status"
            className={`${controlClass} min-h-11 sm:max-w-xs`}
            {...register("status")}
          >
            <option value="draft">Draft (private)</option>
            <option value="published">Published</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notice-publish-at">Publish date and time (India time)</Label>
          <Input
            id="notice-publish-at"
            type="datetime-local"
            className="sm:max-w-xs"
            {...register("publishAt")}
          />
          <p className="text-xs text-muted-foreground">
            {publishing
              ? "Leave empty to publish now. A future date schedules the notice, and it appears within an hour of that time."
              : "Optional. Used when you set the status to Published."}
          </p>
          {errors.publishAt && (
            <p role="alert" className="text-sm text-destructive">
              {errors.publishAt.message}
            </p>
          )}
        </div>

        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" {...register("isPinned")} /> Pin to the top of
          the list
        </label>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-3 backdrop-blur lg:left-64">
        <div className="container-page flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending || !isDirty}>
            {pending ? "Saving..." : "Save notice"}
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
