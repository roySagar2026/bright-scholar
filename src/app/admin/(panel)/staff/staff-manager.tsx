"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { MediaPicker } from "@/components/admin/media-picker";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MediaItem } from "@/lib/media/types";
import { type StaffInput, staffSchema } from "@/lib/validation/staff";
import { createStaffAction, deleteStaffAction, moveStaffAction, saveStaffAction } from "./actions";

type Person = StaffInput & { id: string };

const controlClass =
  "border-input bg-background w-full rounded-md border px-3 text-sm focus-visible:outline-2";

function StaffCard({
  person,
  index,
  total,
  mediaItems,
}: {
  person: Person;
  index: number;
  total: number;
  mediaItems: MediaItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const { id, ...defaults } = person;
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<StaffInput>({ resolver: zodResolver(staffSchema), defaultValues: defaults });

  const save = handleSubmit((values) => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveStaffAction(id, values);
      if (!result.ok) return setStatus({ type: "error", text: result.error });
      reset(values);
      setStatus({ type: "success", text: "Saved." });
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
        <summary className="flex min-h-14 cursor-pointer flex-wrap items-center gap-2 p-3">
          <span className="font-semibold">{defaults.name}</span>
          <span className="text-sm text-muted-foreground">{defaults.roleTitle}</span>
          <Badge variant="secondary" className="capitalize">
            {defaults.group}
          </Badge>
          {!defaults.isVisible && <Badge variant="outline">Hidden</Badge>}
        </summary>

        <form onSubmit={save} noValidate className="space-y-5 border-t p-4">
          <div className="grid gap-4 md:grid-cols-2">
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
              <Label htmlFor={`role-${id}`}>Role</Label>
              <Input id={`role-${id}`} {...register("roleTitle")} />
              {errors.roleTitle && (
                <p role="alert" className="text-sm text-destructive">
                  {errors.roleTitle.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`bio-${id}`}>Short bio</Label>
            <textarea
              id={`bio-${id}`}
              rows={3}
              className={`${controlClass} min-h-24 py-2`}
              {...register("bio")}
            />
            {errors.bio && (
              <p role="alert" className="text-sm text-destructive">
                {errors.bio.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`group-${id}`}>Group</Label>
              <select
                id={`group-${id}`}
                className={`${controlClass} min-h-11`}
                {...register("group")}
              >
                <option value="leadership">Leadership (shown on About Us)</option>
                <option value="teaching">Teaching staff</option>
                <option value="support">Support staff</option>
              </select>
            </div>
            <Controller
              control={control}
              name="photoId"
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
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              aria-label={`Move ${defaults.name} up`}
              disabled={pending || index === 0}
              onClick={() => run(() => moveStaffAction(id, -1))}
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
              onClick={() => run(() => moveStaffAction(id, 1))}
            >
              <Icon icon={ArrowDown} />
            </Button>
            {confirming ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={pending}
                  onClick={() => run(() => deleteStaffAction(id))}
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

export function StaffManager({
  people,
  mediaItems,
}: {
  people: Person[];
  mediaItems: MediaItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      {people.length === 0 && (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          No people yet. Add the first one below.
        </p>
      )}
      <ul className="space-y-3">
        {people.map((person, index) => (
          <StaffCard
            key={person.id}
            person={person}
            index={index}
            total={people.length}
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
            await createStaffAction();
            router.refresh();
          })
        }
      >
        <Icon icon={Plus} size="sm" /> Add person
      </Button>
      <p className="text-sm text-muted-foreground">
        A new person starts hidden. Open it, fill it in, tick &quot;Show on the website&quot; and
        save.
      </p>
    </div>
  );
}
