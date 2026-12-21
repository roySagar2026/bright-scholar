"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EVENT_KIND_LABELS, EVENT_KINDS } from "@/lib/events/kinds";
import { type EventInput, eventSchema } from "@/lib/validation/events";
import { saveEventAction } from "../actions";

const controlClass =
  "border-input bg-background w-full rounded-md border px-3 text-sm focus-visible:outline-2";

export function EventEditor({ eventId, defaults }: { eventId: string; defaults: EventInput }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm<EventInput>({ resolver: zodResolver(eventSchema), defaultValues: defaults });
  const allDay = watch("allDay");

  const switchMode = (checked: boolean) => {
    const start = getValues("startsAt");
    const end = getValues("endsAt");
    setValue(
      "startsAt",
      checked ? start.slice(0, 10) : start ? `${start.slice(0, 10)}T10:00` : "",
      { shouldDirty: true },
    );
    setValue("endsAt", checked ? end.slice(0, 10) : end ? `${end.slice(0, 10)}T13:00` : "", {
      shouldDirty: true,
    });
  };

  const onSubmit = handleSubmit((values) => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveEventAction(eventId, values);
      if (!result.ok) return setStatus({ type: "error", text: result.error });
      reset(values);
      setStatus({
        type: "success",
        text: "Saved. Visible dates appear on the website within the hour, or right after a refresh.",
      });
      router.refresh();
    });
  });

  const inputType = allDay ? "date" : "datetime-local";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 pb-24">
      <section className="space-y-5 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
        <h2 className="font-display text-xl font-bold">Details</h2>

        <div className="space-y-2">
          <Label htmlFor="event-title">Title</Label>
          <Input id="event-title" {...register("title")} />
          {errors.title && (
            <p role="alert" className="text-sm text-destructive">
              {errors.title.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="event-kind">Kind</Label>
          <select
            id="event-kind"
            className={`${controlClass} min-h-11 sm:max-w-xs`}
            {...register("kind")}
          >
            {EVENT_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {EVENT_KIND_LABELS[kind]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="event-description">Description (optional)</Label>
          <textarea
            id="event-description"
            rows={3}
            className={`${controlClass} min-h-24 py-2`}
            {...register("description")}
          />
          {errors.description && (
            <p role="alert" className="text-sm text-destructive">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="event-venue">Venue (optional)</Label>
            <Input
              id="event-venue"
              placeholder="Leave empty to use the school"
              {...register("venue")}
            />
            {errors.venue && (
              <p role="alert" className="text-sm text-destructive">
                {errors.venue.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="event-link">More information link (optional)</Label>
            <Input id="event-link" placeholder="/admissions" {...register("linkHref")} />
            {errors.linkHref && (
              <p role="alert" className="text-sm text-destructive">
                {errors.linkHref.message}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-5 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
        <h2 className="font-display text-xl font-bold">When (India time)</h2>

        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-5"
            {...register("allDay", { onChange: (e) => switchMode(e.target.checked) })}
          />
          All day, or a range of days (for example, an admission window)
        </label>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="event-start">{allDay ? "First day" : "Starts"}</Label>
            <Input
              key={`start-${inputType}`}
              id="event-start"
              type={inputType}
              {...register("startsAt")}
            />
            {errors.startsAt && (
              <p role="alert" className="text-sm text-destructive">
                {errors.startsAt.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="event-end">{allDay ? "Last day (optional)" : "Ends (optional)"}</Label>
            <Input
              key={`end-${inputType}`}
              id="event-end"
              type={inputType}
              {...register("endsAt")}
            />
            {errors.endsAt && (
              <p role="alert" className="text-sm text-destructive">
                {errors.endsAt.message}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
        <h2 className="font-display text-xl font-bold">Visibility</h2>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" {...register("isVisible")} /> Show on the
          website
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5" {...register("isCancelled")} /> This date is
          cancelled (it stays visible, marked as cancelled)
        </label>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-3 backdrop-blur lg:left-64">
        <div className="container-page flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending || !isDirty}>
            {pending ? "Saving..." : "Save date"}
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
