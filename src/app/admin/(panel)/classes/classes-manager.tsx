"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClassAction, deleteClassAction, moveClassAction } from "./actions";

interface Row {
  id: string;
  name: string;
  ageLabel: string;
  isVisible: boolean;
  feeCount: number;
  subjectCount: number;
}

export function ClassesManager({ rows }: { rows: Row[] }) {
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
          No classes yet. Add the first one below.
        </p>
      )}

      <ul className="space-y-3">
        {rows.map((row, index) => (
          <li
            key={row.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 shadow-soft sm:p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {row.name}{" "}
                <span className="text-sm font-normal text-muted-foreground">({row.ageLabel})</span>
              </p>
              <p className="text-sm text-muted-foreground">
                {row.feeCount} fee items · {row.subjectCount} subjects
              </p>
            </div>
            {!row.isVisible && <Badge variant="outline">Hidden</Badge>}

            <Button asChild variant="secondary">
              <Link href={`/admin/classes/${row.id}`}>Edit</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              aria-label={`Move ${row.name} up`}
              disabled={pending || index === 0}
              onClick={() => run(() => moveClassAction(row.id, -1))}
            >
              <Icon icon={ArrowUp} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              aria-label={`Move ${row.name} down`}
              disabled={pending || index === rows.length - 1}
              onClick={() => run(() => moveClassAction(row.id, 1))}
            >
              <Icon icon={ArrowDown} />
            </Button>
            {confirming === row.id ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={pending}
                  onClick={() => run(() => deleteClassAction(row.id))}
                >
                  Delete with its fees and syllabus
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
                aria-label={`Delete ${row.name}`}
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
          run(createClassAction, (id) =>
            router.push(id ? `/admin/classes/${id}` : "/admin/classes"),
          )
        }
      >
        <Icon icon={Plus} size="sm" /> Add class
      </Button>
    </div>
  );
}
