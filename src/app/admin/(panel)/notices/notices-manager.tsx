"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateIst } from "@/lib/format";
import { createNoticeAction, deleteNoticeAction } from "./actions";

interface Row {
  id: string;
  title: string;
  isPinned: boolean;
  state: "draft" | "scheduled" | "published";
  date: string;
}

const STATE_LABELS = { draft: "Draft", scheduled: "Scheduled", published: "Published" } as const;

export function NoticesManager({ rows }: { rows: Row[] }) {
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
          No notices yet. Add the first one below.
        </p>
      )}

      <ul className="space-y-3">
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 shadow-soft sm:p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{row.title}</p>
              <p className="text-sm text-muted-foreground">{formatDateIst(new Date(row.date))}</p>
            </div>
            {row.isPinned && <Badge className="bg-gold text-gold-foreground">Pinned</Badge>}
            <Badge variant={row.state === "published" ? "secondary" : "outline"}>
              {STATE_LABELS[row.state]}
            </Badge>

            <Button asChild variant="secondary">
              <Link href={`/admin/notices/${row.id}`}>Edit</Link>
            </Button>
            {confirming === row.id ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={pending}
                  onClick={() => run(() => deleteNoticeAction(row.id))}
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
        ))}
      </ul>

      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() =>
          run(createNoticeAction, (id) =>
            router.push(id ? `/admin/notices/${id}` : "/admin/notices"),
          )
        }
      >
        <Icon icon={Plus} size="sm" /> Add notice
      </Button>
    </div>
  );
}
