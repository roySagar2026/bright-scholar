"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { describeWhen } from "@/lib/events/helpers";
import { EVENT_KIND_LABELS, type EventKindValue } from "@/lib/events/kinds";
import { createEventAction, deleteEventAction } from "./actions";

interface Row {
  id: string;
  title: string;
  kind: EventKindValue;
  startsAt: string;
  endsAt: string | null;
  isAllDay: boolean;
  isCancelled: boolean;
  isVisible: boolean;
  upcoming: boolean;
}

export function EventsManager({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = (
    task: () => Promise<{ ok: boolean; error?: string; id?: string }>,
    then?: (id?: string) => void,
  ) =>
    startTransition(async () => {
      setError(null);
      const result = await task();
      if (!result.ok) return setError(result.error ?? "Something went wrong.");
      setConfirming(null);
      if (then) then(result.id);
      else router.refresh();
    });

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {rows.length === 0 && (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          No dates yet. Add the first one below.
        </p>
      )}

      <ul className="space-y-3">
        {rows.map((row) => {
          const when = describeWhen({
            startsAt: new Date(row.startsAt),
            endsAt: row.endsAt ? new Date(row.endsAt) : null,
            isAllDay: row.isAllDay,
          });
          return (
            <li
              key={row.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 shadow-soft sm:p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{row.title}</p>
                <p className="text-sm text-muted-foreground">
                  {when.date}
                  {when.time ? ` · ${when.time}` : ""}
                </p>
              </div>
              <Badge variant="secondary">{EVENT_KIND_LABELS[row.kind]}</Badge>
              {row.isCancelled && <Badge className="bg-destructive text-white">Cancelled</Badge>}
              {!row.isVisible && <Badge variant="outline">Hidden</Badge>}
              {!row.upcoming && <Badge variant="outline">Past</Badge>}

              <Button asChild variant="secondary">
                <Link href={`/admin/events/${row.id}`}>Edit</Link>
              </Button>
              {confirming === row.id ? (
                <>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={pending}
                    onClick={() => run(() => deleteEventAction(row.id))}
                  >
                    Yes, delete
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => setConfirming(null)}>
                    Cancel
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11"
                  aria-label={`Delete ${row.title}`}
                  onClick={() => setConfirming(row.id)}
                >
                  <Icon icon={Trash2} />
                </Button>
              )}
            </li>
          );
        })}
      </ul>

      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() =>
          run(createEventAction, (id) => router.push(id ? `/admin/events/${id}` : "/admin/events"))
        }
      >
        <Icon icon={Plus} size="sm" /> Add date
      </Button>
    </div>
  );
}
