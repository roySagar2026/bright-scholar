"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createAlbumAction, deleteAlbumAction, moveAlbumAction } from "./actions";

interface Row {
  id: string;
  title: string;
  isVisible: boolean;
  photoCount: number;
}

export function GalleryManager({ rows }: { rows: Row[] }) {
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
          No albums yet. Add the first one below.
        </p>
      )}

      <ul className="space-y-3">
        {rows.map((row, index) => (
          <li
            key={row.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 shadow-soft sm:p-4"
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{row.title}</p>
              <p className="text-sm text-muted-foreground">
                {row.photoCount} {row.photoCount === 1 ? "photo" : "photos"}
              </p>
            </div>
            {!row.isVisible && <Badge variant="outline">Hidden</Badge>}
            {row.isVisible && row.photoCount === 0 && (
              <Badge variant="outline">Empty, not shown</Badge>
            )}

            <Button asChild variant="secondary">
              <Link href={`/admin/gallery/${row.id}`}>Edit</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              aria-label={`Move ${row.title} up`}
              disabled={pending || index === 0}
              onClick={() => run(() => moveAlbumAction(row.id, -1))}
            >
              <Icon icon={ArrowUp} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              aria-label={`Move ${row.title} down`}
              disabled={pending || index === rows.length - 1}
              onClick={() => run(() => moveAlbumAction(row.id, 1))}
            >
              <Icon icon={ArrowDown} />
            </Button>
            {confirming === row.id ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={pending}
                  onClick={() => run(() => deleteAlbumAction(row.id))}
                >
                  Delete album (photos stay in Media)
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
          run(createAlbumAction, (id) =>
            router.push(id ? `/admin/gallery/${id}` : "/admin/gallery"),
          )
        }
      >
        <Icon icon={Plus} size="sm" /> Add album
      </Button>
    </div>
  );
}
