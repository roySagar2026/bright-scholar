"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDateIst } from "@/lib/format";
import { type RedirectInput, redirectSchema } from "@/lib/validation/redirects";
import { createRedirectAction, deleteRedirectAction, toggleRedirectAction } from "./actions";

interface Row {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: number;
  isActive: boolean;
  createdAt: string;
}

const controlClass =
  "border-input bg-background min-h-11 w-full rounded-md border px-3 text-sm focus-visible:outline-2";

export function RedirectsManager({ rows, pagePaths }: { rows: Row[]; pagePaths: string[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RedirectInput>({
    resolver: zodResolver(redirectSchema),
    defaultValues: { fromPath: "", toPath: "", statusCode: "301" },
  });

  const run = (task: () => Promise<{ ok: boolean; error?: string }>, success?: string) =>
    startTransition(async () => {
      setMessage(null);
      const result = await task();
      if (!result.ok)
        return setMessage({ type: "error", text: result.error ?? "Something went wrong." });
      setConfirming(null);
      if (success) setMessage({ type: "success", text: success });
      router.refresh();
    });

  const onSubmit = handleSubmit((values) =>
    run(async () => {
      const result = await createRedirectAction(values);
      if (result.ok) reset();
      return result;
    }, "Redirect added. It works right away."),
  );

  return (
    <div className="space-y-6">
      <form
        onSubmit={onSubmit}
        noValidate
        className="space-y-4 rounded-xl border bg-card p-4 shadow-soft sm:p-6"
      >
        <h2 className="font-display text-xl font-bold">Add a redirect</h2>
        <datalist id="page-paths">
          {pagePaths.map((path) => (
            <option key={path} value={path} />
          ))}
        </datalist>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="fromPath">Old address</Label>
            <Input
              id="fromPath"
              placeholder="/about-us.html"
              autoComplete="off"
              {...register("fromPath")}
            />
            {errors.fromPath && (
              <p role="alert" className="text-sm text-destructive">
                {errors.fromPath.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="toPath">New address</Label>
            <Input
              id="toPath"
              list="page-paths"
              placeholder="/about or https://..."
              autoComplete="off"
              {...register("toPath")}
            />
            {errors.toPath && (
              <p role="alert" className="text-sm text-destructive">
                {errors.toPath.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="statusCode">Type</Label>
          <select
            id="statusCode"
            className={`${controlClass} sm:max-w-md`}
            {...register("statusCode")}
          >
            <option value="301">
              Permanent: the page moved for good (best for search engines)
            </option>
            <option value="302">Temporary: the page will come back</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "Saving..." : "Add redirect"}
          </Button>
          {message && (
            <p
              role={message.type === "error" ? "alert" : "status"}
              className={
                message.type === "error" ? "text-sm text-destructive" : "text-sm text-teal"
              }
            >
              {message.text}
            </p>
          )}
        </div>
      </form>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          No redirects yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 shadow-soft sm:p-4"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="flex flex-wrap items-center gap-2 font-medium break-all">
                  <code>{row.fromPath}</code>
                  <Icon icon={ArrowRight} size="sm" className="text-muted-foreground" />
                  <code>{row.toPath}</code>
                </p>
                <p className="text-xs text-muted-foreground">
                  Added {formatDateIst(new Date(row.createdAt))}
                </p>
              </div>
              <Badge variant="secondary">
                {row.statusCode === 301 ? "Permanent" : "Temporary"}
              </Badge>
              {!row.isActive && <Badge variant="outline">Off</Badge>}

              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => run(() => toggleRedirectAction(row.id))}
              >
                {row.isActive ? "Turn off" : "Turn on"}
              </Button>
              {confirming === row.id ? (
                <>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={pending}
                    onClick={() => run(() => deleteRedirectAction(row.id))}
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
                  aria-label={`Delete redirect from ${row.fromPath}`}
                  onClick={() => setConfirming(row.id)}
                >
                  <Icon icon={Trash2} />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
