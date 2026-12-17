"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { MediaPicker } from "@/components/admin/media-picker";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DESCRIPTION_LIMITS, type LengthState, lengthState, TITLE_LIMITS } from "@/lib/seo/lengths";
import type { MediaItem } from "@/lib/media/types";
import { type PageSeoInput, pageSeoSchema } from "@/lib/validation/seo";
import { savePageSeoAction } from "./actions";

const controlClass =
  "border-input bg-background w-full rounded-md border px-3 text-sm focus-visible:outline-2";

const ADVICE: Record<LengthState, string> = {
  empty: "Empty. A default is used instead.",
  short: "A little short. Add more detail.",
  good: "Good length.",
  long: "Too long. Search engines will cut it off.",
};

function Meter({ length, limits }: { length: number; limits: { min: number; max: number } }) {
  const state = lengthState(length, limits);
  return (
    <p
      className={
        state === "good"
          ? "text-xs text-teal"
          : state === "long"
            ? "text-xs text-destructive"
            : "text-xs text-muted-foreground"
      }
    >
      {length} characters (aim for {limits.min} to {limits.max}). {ADVICE[state]}
    </p>
  );
}

interface SeoFormProps {
  pageKey: string;
  pageTitle: string;
  path: string;
  schoolName: string;
  siteUrl: string;
  fallbackDescription: string;
  inheritedImageUrl: string | null;
  defaults: PageSeoInput;
  mediaItems: MediaItem[];
}

export function SeoForm({
  pageKey,
  pageTitle,
  path,
  schoolName,
  siteUrl,
  fallbackDescription,
  inheritedImageUrl,
  defaults,
  mediaItems,
}: SeoFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<PageSeoInput>({ resolver: zodResolver(pageSeoSchema), defaultValues: defaults });

  const values = watch();
  const shownTitle = values.seoTitle.trim() || `${pageTitle} | ${schoolName}`;
  const shownDescription = values.seoDescription.trim() || fallbackDescription;
  const host = new URL(siteUrl).host;
  const crumb =
    path === "/"
      ? host
      : `${host}${path
          .split("/")
          .filter(Boolean)
          .map((part) => ` › ${part}`)
          .join("")}`;
  const chosen = mediaItems.find((item) => item.id === values.ogImageId);
  const previewImage = chosen?.url ?? inheritedImageUrl;

  const onSubmit = handleSubmit((submitted) => {
    setStatus(null);
    startTransition(async () => {
      const result = await savePageSeoAction(pageKey, submitted);
      if (!result.ok) return setStatus({ type: "error", text: result.error });
      reset(submitted);
      setStatus({ type: "success", text: "Saved. The live page is updated." });
      router.refresh();
    });
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid items-start gap-6 pb-24 lg:grid-cols-[1fr_24rem]"
    >
      <div className="space-y-6">
        <section className="space-y-5 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
          <h2 className="font-display text-xl font-bold">Search results</h2>

          <div className="space-y-2">
            <Label htmlFor="seoTitle">SEO title</Label>
            <Input
              id="seoTitle"
              placeholder={`${pageTitle} | ${schoolName}`}
              {...register("seoTitle")}
            />
            <Meter length={values.seoTitle.trim().length} limits={TITLE_LIMITS} />
            {errors.seoTitle && (
              <p role="alert" className="text-sm text-destructive">
                {errors.seoTitle.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="seoDescription">Meta description</Label>
            <textarea
              id="seoDescription"
              rows={3}
              className={`${controlClass} min-h-24 py-2`}
              {...register("seoDescription")}
            />
            <Meter length={values.seoDescription.trim().length} limits={DESCRIPTION_LIMITS} />
            {errors.seoDescription && (
              <p role="alert" className="text-sm text-destructive">
                {errors.seoDescription.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="canonicalUrl">Canonical link (optional)</Label>
            <Input
              id="canonicalUrl"
              placeholder="Leave empty to use this page's own address"
              {...register("canonicalUrl")}
            />
            <p className="text-xs text-muted-foreground">
              Only change this if the same content lives at another address that should be treated
              as the main one.
            </p>
            {errors.canonicalUrl && (
              <p role="alert" className="text-sm text-destructive">
                {errors.canonicalUrl.message}
              </p>
            )}
          </div>

          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1 size-5 shrink-0" {...register("noindex")} />
            <span className="text-sm">
              <strong>Hide this page from search engines</strong> (noindex). It also leaves the
              sitemap. Use it for pages that should only be shared by link.
            </span>
          </label>
        </section>

        <section className="space-y-4 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
          <h2 className="font-display text-xl font-bold">Social sharing image</h2>
          <Controller
            control={control}
            name="ogImageId"
            render={({ field }) => (
              <MediaPicker
                label="Image"
                value={field.value || null}
                onChange={(id) => field.onChange(id ?? "")}
                items={mediaItems}
              />
            )}
          />
          <p className="text-xs text-muted-foreground">
            Wide photos about 1200 x 630 work best.{" "}
            {pageKey === "home"
              ? "Pages without their own image use this one."
              : "If you leave it empty, the Home page's image is used."}
          </p>
        </section>
      </div>

      <aside aria-label="Previews" className="space-y-6 lg:sticky lg:top-6">
        <section className="space-y-2 rounded-xl border bg-card p-4">
          <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Google preview (approximate)
          </h2>
          <p className="truncate text-sm text-muted-foreground">{crumb}</p>
          <p className="line-clamp-2 text-xl leading-snug text-blue-700">{shownTitle}</p>
          <p className="line-clamp-3 text-sm">{shownDescription}</p>
          {values.noindex && (
            <p className="rounded-md bg-destructive/10 p-2 text-xs text-destructive">
              This page is hidden from search engines.
            </p>
          )}
        </section>

        <section className="overflow-hidden rounded-xl border bg-card">
          <h2 className="px-4 pt-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Social share preview
          </h2>
          <div className="m-4 overflow-hidden rounded-lg border">
            <div className="grid aspect-[1.91/1] place-items-center overflow-hidden bg-secondary">
              {previewImage ? (
                // eslint-disable-next-line @next/next/no-img-element -- admin preview of an already-optimised image
                <img src={previewImage} alt="" className="size-full object-cover" />
              ) : (
                <Icon icon={ImageIcon} className="size-10 text-muted-foreground" />
              )}
            </div>
            <div className="space-y-0.5 p-3">
              <p className="text-xs text-muted-foreground uppercase">{host}</p>
              <p className="line-clamp-2 text-sm font-semibold">{shownTitle}</p>
              <p className="line-clamp-2 text-xs text-muted-foreground">{shownDescription}</p>
            </div>
          </div>
        </section>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-3 backdrop-blur lg:left-64">
        <div className="container-page flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending || !isDirty}>
            {pending ? "Saving..." : "Save SEO settings"}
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
