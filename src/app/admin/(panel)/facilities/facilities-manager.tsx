"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { MediaPicker } from "@/components/admin/media-picker";
import { getIcon } from "@/components/blocks/icon-map";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ICON_OPTIONS } from "@/lib/blocks/icon-names";
import type { MediaItem } from "@/lib/media/types";
import { type FacilityInput, facilitySchema } from "@/lib/validation/facilities";
import {
  createFacilityAction,
  deleteFacilityAction,
  moveFacilityAction,
  saveFacilityAction,
} from "./actions";

type Item = FacilityInput & { id: string };

const controlClass =
  "border-input bg-background w-full rounded-md border px-3 text-sm focus-visible:outline-2";

function FacilityCard({
  item,
  index,
  total,
  mediaItems,
}: {
  item: Item;
  index: number;
  total: number;
  mediaItems: MediaItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const { id, ...defaults } = item;
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<FacilityInput>({ resolver: zodResolver(facilitySchema), defaultValues: defaults });
  const chosenIcon = watch("iconName");

  const save = handleSubmit((values) => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveFacilityAction(id, values);
      if (!result.ok) return setStatus({ type: "error", text: result.error });
      reset(values);
      setStatus({ type: "success", text: "Saved. The public pages are updated." });
      router.refresh();
    });
  });

  const run = (task: () => Promise<{ ok: boolean; error?: string }>) =>
    startTransition(async () => {
      setStatus(null);
      const result = await task();
      if (!result.ok)
        return setStatus({ type: "error", text: result.error ?? "Something went wrong." });
      router.refresh();
    });

  return (
    <li className="rounded-xl border bg-card shadow-soft">
      <details>
        <summary className="flex min-h-14 cursor-pointer flex-wrap items-center gap-3 p-3">
          <span className="grid size-9 place-items-center rounded-full bg-secondary text-primary">
            <Icon icon={getIcon(defaults.iconName)} />
          </span>
          <span className="font-semibold">{defaults.name}</span>
          <span className="hidden text-sm text-muted-foreground sm:inline">{defaults.summary}</span>
          {!defaults.isVisible && <Badge variant="outline">Hidden</Badge>}
        </summary>

        <form onSubmit={save} noValidate className="space-y-5 border-t p-4">
          <div className="space-y-2">
            <Label htmlFor={`name-${id}`}>Name</Label>
            <Input id={`name-${id}`} {...register("name")} />
            {errors.name && (
              <p role="alert" className="text-sm text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`summary-${id}`}>One-line summary</Label>
            <Input id={`summary-${id}`} {...register("summary")} />
            {errors.summary && (
              <p role="alert" className="text-sm text-destructive">
                {errors.summary.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`description-${id}`}>Description (shown on the Facilities page)</Label>
            <textarea
              id={`description-${id}`}
              rows={5}
              className={`${controlClass} min-h-28 py-2`}
              {...register("description")}
            />
            <p className="text-xs text-muted-foreground">Leave a blank line between paragraphs.</p>
            {errors.description && (
              <p role="alert" className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`icon-${id}`}>Icon</Label>
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                  <Icon icon={getIcon(chosenIcon)} size="lg" />
                </span>
                <select
                  id={`icon-${id}`}
                  className={`${controlClass} min-h-11`}
                  {...register("iconName")}
                >
                  {ICON_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Controller
              control={control}
              name="imageId"
              render={({ field }) => (
                <MediaPicker
                  label="Photo"
                  value={field.value || null}
                  onChange={(mediaId) => field.onChange(mediaId ?? "")}
                  items={mediaItems}
                />
              )}
            />
          </div>

          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" className="size-5" {...register("isVisible")} /> Show on the
            website
          </label>

          <div className="flex flex-wrap items-center gap-2 border-t pt-4">
            <Button type="submit" disabled={pending || !isDirty}>
              {pending ? "Saving..." : "Save"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              aria-label={`Move ${defaults.name} up`}
              disabled={pending || index === 0}
              onClick={() => run(() => moveFacilityAction(id, -1))}
            >
              <Icon icon={ArrowUp} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              aria-label={`Move ${defaults.name} down`}
              disabled={pending || index === total - 1}
              onClick={() => run(() => moveFacilityAction(id, 1))}
            >
              <Icon icon={ArrowDown} />
            </Button>
            {confirming ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={pending}
                  onClick={() => run(() => deleteFacilityAction(id))}
                >
                  Yes, delete
                </Button>
                <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
                <Icon icon={Trash2} size="sm" /> Delete
              </Button>
            )}
            {status && (
              <p
                role={status.type === "error" ? "alert" : "status"}
                className={
                  status.type === "error" ? "text-sm text-destructive" : "text-sm text-teal"
                }
              >
                {status.text}
              </p>
            )}
          </div>
        </form>
      </details>
    </li>
  );
}

export function FacilitiesManager({
  items,
  mediaItems,
}: {
  items: Item[];
  mediaItems: MediaItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          No facilities yet. Add the first one below.
        </p>
      )}
      <ul className="space-y-3">
        {items.map((item, index) => (
          <FacilityCard
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            mediaItems={mediaItems}
          />
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await createFacilityAction();
            router.refresh();
          })
        }
      >
        <Icon icon={Plus} size="sm" /> Add facility
      </Button>
      <p className="text-sm text-muted-foreground">
        A new facility starts hidden. Open it, fill it in, tick &quot;Show on the website&quot; and
        save.
      </p>
    </div>
  );
}
