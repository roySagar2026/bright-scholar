"use client";

import { ImagePlus, Replace, Trash2 } from "lucide-react";
import { type FormEvent, useRef, useState, useTransition } from "react";
import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { compressImage } from "@/lib/client/compress-image";
import type { MediaItem } from "@/lib/media/types";
import { deleteMediaAction, updateAltTextAction } from "./actions";

type Message = { type: "error" | "success"; text: string } | null;

const formatKb = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

function MediaCard({
  item,
  onUpdated,
  onRemoved,
  onMessage,
}: {
  item: MediaItem;
  onUpdated: (item: MediaItem) => void;
  onRemoved: (id: string) => void;
  onMessage: (message: Message) => void;
}) {
  const [alt, setAlt] = useState(item.altText);
  const [confirming, setConfirming] = useState(false);
  const [busy, startTransition] = useTransition();
  const replaceInput = useRef<HTMLInputElement>(null);

  const saveAlt = () =>
    startTransition(async () => {
      const result = await updateAltTextAction(item.id, alt);
      if (!result.ok) return onMessage({ type: "error", text: result.error });
      onUpdated({ ...item, altText: alt.trim() });
      onMessage({ type: "success", text: "Alt text saved." });
    });

  const remove = () =>
    startTransition(async () => {
      const result = await deleteMediaAction(item.id);
      setConfirming(false);
      if (!result.ok) return onMessage({ type: "error", text: result.error });
      onRemoved(item.id);
      onMessage({ type: "success", text: "Image deleted." });
    });

  const replaceFile = async (file: File | undefined) => {
    if (!file) return;
    onMessage(null);
    const prepared = await compressImage(file);
    const form = new FormData();
    form.set("file", prepared);
    const response = await fetch(`/api/media/${item.id}`, { method: "PUT", body: form });
    const data = (await response.json().catch(() => ({}))) as { media?: MediaItem; error?: string };
    if (!response.ok || !data.media) {
      return onMessage({ type: "error", text: data.error ?? "Replace failed." });
    }
    onUpdated(data.media);
    onMessage({ type: "success", text: "Image replaced." });
  };

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-soft">
      {/* eslint-disable-next-line @next/next/no-img-element -- thumbnails are already optimised */}
      <img
        src={item.thumbUrl}
        alt={item.altText}
        width={item.width ?? undefined}
        height={item.height ?? undefined}
        loading="lazy"
        className="aspect-[4/3] w-full bg-muted object-cover"
      />
      <div className="flex flex-1 flex-col gap-3 p-3">
        <p className="truncate text-xs text-muted-foreground">
          {item.fileName} · {item.width}×{item.height} · {formatKb(item.sizeBytes)}
        </p>

        <div className="space-y-1">
          <Label htmlFor={`alt-${item.id}`} className="text-xs">
            Alt text
          </Label>
          <Input id={`alt-${item.id}`} value={alt} onChange={(e) => setAlt(e.target.value)} />
        </div>

        <div className="mt-auto flex flex-wrap gap-2">
          <Button size="sm" onClick={saveAlt} disabled={busy || alt.trim() === item.altText}>
            Save
          </Button>
          <input
            ref={replaceInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/x-icon,image/vnd.microsoft.icon,.ico"
            className="sr-only"
            tabIndex={-1}
            aria-label={`Replace file for ${item.fileName}`}
            onChange={(e) => {
              void replaceFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => replaceInput.current?.click()}
            disabled={busy}
          >
            <Icon icon={Replace} size="sm" /> Replace
          </Button>
          {confirming ? (
            <>
              <Button size="sm" variant="destructive" onClick={remove} disabled={busy}>
                Yes, delete
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setConfirming(true)} disabled={busy}>
              <Icon icon={Trash2} size="sm" /> Delete
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

export function MediaLibrary({ initialItems }: { initialItems: MediaItem[] }) {
  const [items, setItems] = useState(initialItems);
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function upload(event: FormEvent) {
    event.preventDefault();
    if (!file) return setMessage({ type: "error", text: "Choose an image first." });
    if (alt.trim().length < 3) {
      return setMessage({ type: "error", text: "Describe the image (at least 3 characters)." });
    }

    setUploading(true);
    setMessage(null);
    try {
      const prepared = await compressImage(file);
      const form = new FormData();
      form.set("file", prepared);
      form.set("altText", alt);

      const response = await fetch("/api/media", { method: "POST", body: form });
      const data = (await response.json().catch(() => ({}))) as {
        media?: MediaItem;
        error?: string;
      };
      if (!response.ok || !data.media) {
        return setMessage({ type: "error", text: data.error ?? "Upload failed." });
      }
      setItems((current) => [data.media as MediaItem, ...current]);
      setFile(null);
      setAlt("");
      if (fileInput.current) fileInput.current.value = "";
      setMessage({ type: "success", text: "Image uploaded." });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={upload}
        className="grid gap-4 rounded-xl border bg-card p-4 shadow-soft md:grid-cols-[1fr_1fr_auto] md:items-end"
      >
        <div className="space-y-2">
          <Label htmlFor="media-file">Image (JPEG, PNG, WebP, AVIF or ICO)</Label>
          <Input
            id="media-file"
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/x-icon,image/vnd.microsoft.icon,.ico"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="media-alt">Alt text (required)</Label>
          <Input
            id="media-alt"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="e.g. Children playing in the school playground"
          />
        </div>
        <Button type="submit" disabled={uploading}>
          <Icon icon={ImagePlus} size="sm" />
          {uploading ? "Uploading..." : "Upload"}
        </Button>
      </form>

      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={
            message.type === "error"
              ? "rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              : "rounded-lg bg-teal/10 p-3 text-sm text-teal"
          }
        >
          {message.text}
        </p>
      )}

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          No images yet. Upload your first photo above.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              onMessage={setMessage}
              onUpdated={(updated) =>
                setItems((current) => current.map((i) => (i.id === updated.id ? updated : i)))
              }
              onRemoved={(id) => setItems((current) => current.filter((i) => i.id !== id))}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
