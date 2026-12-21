"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { MediaPicker } from "@/components/admin/media-picker";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PageBlock } from "@/db/schema";
import {
  BLOCK_TYPES,
  type BlockDefinition,
  type BlockType,
  blockDefinitions,
  type FieldDef,
  isBlockType,
  type ItemFieldDef,
} from "@/lib/blocks/registry";
import type { MediaItem } from "@/lib/media/types";
import { discardDraftAction, publishPageAction, saveDraftAction } from "../actions";
import { MediaMultiPicker } from "@/components/admin/media-multi-picker";
import { countWords } from "@/lib/text";

const controlClass =
  "border-input bg-background w-full rounded-md border px-3 text-sm focus-visible:outline-2";

type Row = Record<string, string>;

function SelectControl({
  id,
  value,
  options,
  onChange,
}: {
  id: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${controlClass} min-h-11`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function ItemField({
  field,
  id,
  value,
  onChange,
}: {
  field: ItemFieldDef;
  id: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs">
        {field.label}
      </Label>
      {field.kind === "select" ? (
        <SelectControl id={id} value={value} options={field.options} onChange={onChange} />
      ) : (
        <Input
          id={id}
          value={value}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

function ListEditor({
  field,
  idPrefix,
  value,
  onChange,
}: {
  field: Extract<FieldDef, { kind: "list" }>;
  idPrefix: string;
  value: unknown;
  onChange: (rows: Row[]) => void;
}) {
  const rows: Row[] = Array.isArray(value) ? (value as Row[]) : [];

  const setCell = (index: number, name: string, cell: string) =>
    onChange(rows.map((row, i) => (i === index ? { ...row, [name]: cell } : row)));

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    const [item] = next.splice(index, 1);
    if (item) next.splice(target, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{field.label}</p>
      <ul className="space-y-3">
        {rows.map((row, index) => (
          <li key={index} className="space-y-3 rounded-lg border bg-muted/50 p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              {field.itemFields.map((itemField) => (
                <ItemField
                  key={itemField.name}
                  field={itemField}
                  id={`${idPrefix}-${field.name}-${index}-${itemField.name}`}
                  value={row[itemField.name] ?? ""}
                  onChange={(cell) => setCell(index, itemField.name, cell)}
                />
              ))}
            </div>
            <div className="flex justify-end gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11"
                aria-label={`Move ${field.itemLabel} ${index + 1} up`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <Icon icon={ArrowUp} />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11"
                aria-label={`Move ${field.itemLabel} ${index + 1} down`}
                disabled={index === rows.length - 1}
                onClick={() => move(index, 1)}
              >
                <Icon icon={ArrowDown} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                aria-label={`Remove ${field.itemLabel} ${index + 1}`}
                onClick={() => onChange(rows.filter((_, i) => i !== index))}
              >
                <Icon icon={Trash2} />
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={rows.length >= field.max}
        onClick={() => onChange([...rows, { ...field.newItem }])}
      >
        <Icon icon={Plus} size="sm" /> Add {field.itemLabel}
      </Button>
      {field.hint && <p className="text-xs text-muted-foreground">{field.hint}</p>}
    </div>
  );
}

function WordMeter({ text, min, max }: { text: string; min: number; max: number }) {
  const words = countWords(text);
  const good = words >= min && words <= max;
  return (
    <p className={good ? "text-xs text-teal" : "text-xs text-muted-foreground"}>
      {words} words (aim for {min} to {max}).{" "}
      {good
        ? "Good length for search and voice answers."
        : words < min
          ? "A little short. Add the key facts."
          : "A little long. Trim it to the essentials."}
    </p>
  );
}

function FieldEditor({
  field,
  idPrefix,
  value,
  onChange,
  mediaItems,
}: {
  field: FieldDef;
  idPrefix: string;
  value: unknown;
  onChange: (value: unknown) => void;
  mediaItems: MediaItem[];
}) {
  const id = `${idPrefix}-${field.name}`;
  const text = typeof value === "string" ? value : "";

  if (field.kind === "list") {
    return <ListEditor field={field} idPrefix={idPrefix} value={value} onChange={onChange} />;
  }

  if (field.kind === "media") {
    return (
      <div className="space-y-2">
        <MediaPicker
          label={field.label}
          value={text || null}
          onChange={(mediaId) => onChange(mediaId ?? "")}
          items={mediaItems}
        />
        {field.hint && <p className="text-xs text-muted-foreground">{field.hint}</p>}
      </div>
    );
  }

  if (field.kind === "mediaList") {
    const ids = Array.isArray(value) ? (value as string[]) : [];
    return (
      <div className="space-y-2">
        <MediaMultiPicker
          label={field.label}
          value={ids}
          onChange={onChange}
          items={mediaItems}
          max={field.max}
        />
        {field.hint && <p className="text-xs text-muted-foreground">{field.hint}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{field.label}</Label>
      {field.kind === "text" && (
        <Input
          id={id}
          value={text}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {field.kind === "textarea" && (
        <textarea
          id={id}
          rows={field.rows ?? 5}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          className={`${controlClass} min-h-28 py-2`}
        />
      )}
      {field.kind === "textarea" && field.wordMeter && (
        <WordMeter text={text} {...field.wordMeter} />
      )}
      {field.kind === "select" && (
        <SelectControl id={id} value={text} options={field.options} onChange={onChange} />
      )}
      {field.hint && <p className="text-xs text-muted-foreground">{field.hint}</p>}
    </div>
  );
}

interface PageBuilderProps {
  pageKey: string;
  initialBlocks: PageBlock[];
  publishedBlocks: PageBlock[];
  mediaItems: MediaItem[];
}

export function PageBuilder({
  pageKey,
  initialBlocks,
  publishedBlocks,
  mediaItems,
}: PageBuilderProps) {
  const router = useRouter();
  const [blocks, setBlocks] = useState<PageBlock[]>(initialBlocks);
  const [savedDraft, setSavedDraft] = useState(JSON.stringify(initialBlocks));
  const [published, setPublished] = useState(JSON.stringify(publishedBlocks));
  const [newType, setNewType] = useState<BlockType>(BLOCK_TYPES[0] ?? "richText");
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const current = JSON.stringify(blocks);
  const dirty = current !== savedDraft;
  const hasUnpublished = current !== published;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (id: string, patch: Partial<PageBlock>) =>
    setBlocks((all) => all.map((block) => (block.id === id ? { ...block, ...patch } : block)));

  const updateField = (block: PageBlock, name: string, value: unknown) =>
    update(block.id, { data: { ...block.data, [name]: value } });

  const move = (index: number, delta: -1 | 1) =>
    setBlocks((all) => {
      const next = [...all];
      const target = index + delta;
      if (target < 0 || target >= next.length) return all;
      const [item] = next.splice(index, 1);
      if (item) next.splice(target, 0, item);
      return next;
    });

  const add = () => {
    const definition = blockDefinitions[newType];
    setBlocks((all) => [
      ...all,
      {
        id: crypto.randomUUID(),
        type: newType,
        visible: true,
        data: structuredClone(definition.defaults),
      },
    ]);
  };

  const run = (
    task: () => Promise<{ ok: boolean; message?: string; error?: string }>,
    after?: () => void,
  ) => {
    setStatus(null);
    startTransition(async () => {
      const result = await task();
      if (!result.ok)
        return setStatus({ type: "error", text: result.error ?? "Something went wrong." });
      after?.();
      setStatus({ type: "success", text: result.message ?? "Done." });
      router.refresh();
    });
  };

  const saveDraft = () =>
    run(
      () => saveDraftAction(pageKey, blocks),
      () => setSavedDraft(current),
    );

  const publish = () =>
    run(
      () => publishPageAction(pageKey, blocks),
      () => {
        setSavedDraft(current);
        setPublished(current);
      },
    );

  const discard = () =>
    startTransition(async () => {
      setStatus(null);
      const result = await discardDraftAction(pageKey);
      if (!result.ok) return setStatus({ type: "error", text: result.error });
      const restored = result.blocks ?? [];
      setBlocks(restored);
      setSavedDraft(JSON.stringify(restored));
      setStatus({ type: "success", text: result.message });
      router.refresh();
    });

  return (
    <div className="space-y-6 pb-28">
      {blocks.length === 0 && (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          This page has no sections yet. Add the first one below.
        </p>
      )}

      <ul className="space-y-4">
        {blocks.map((block, index) => {
          const definition: BlockDefinition | null = isBlockType(block.type)
            ? blockDefinitions[block.type]
            : null;
          const summary = [block.data.heading, block.data.headline].find(
            (value): value is string => typeof value === "string" && value !== "",
          );

          return (
            <li key={block.id} className="rounded-xl border bg-card shadow-soft">
              <details open>
                <summary className="flex min-h-14 cursor-pointer flex-wrap items-center gap-2 p-3">
                  <span className="w-6 text-sm text-muted-foreground">{index + 1}.</span>
                  <span className="font-semibold">
                    {definition?.label ?? `Unknown (${block.type})`}
                  </span>
                  {summary && (
                    <span className="truncate text-sm text-muted-foreground">{summary}</span>
                  )}
                  {!block.visible && <Badge variant="outline">Hidden</Badge>}
                </summary>

                <div className="space-y-5 border-t p-4">
                  {definition?.fields.map((field) => (
                    <FieldEditor
                      key={field.name}
                      field={field}
                      idPrefix={block.id}
                      value={block.data[field.name]}
                      onChange={(value) => updateField(block, field.name, value)}
                      mediaItems={mediaItems}
                    />
                  ))}

                  <div className="flex flex-wrap items-center gap-2 border-t pt-4">
                    <label className="flex min-h-11 items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="size-5"
                        checked={block.visible}
                        onChange={(e) => update(block.id, { visible: e.target.checked })}
                      />
                      Show on the page
                    </label>
                    <div className="ml-auto flex gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-11"
                        aria-label={`Move section ${index + 1} up`}
                        disabled={index === 0}
                        onClick={() => move(index, -1)}
                      >
                        <Icon icon={ArrowUp} />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="size-11"
                        aria-label={`Move section ${index + 1} down`}
                        disabled={index === blocks.length - 1}
                        onClick={() => move(index, 1)}
                      >
                        <Icon icon={ArrowDown} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-11"
                        aria-label={`Delete section ${index + 1}`}
                        onClick={() => setBlocks((all) => all.filter((b) => b.id !== block.id))}
                      >
                        <Icon icon={Trash2} />
                      </Button>
                    </div>
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4">
        <div className="min-w-56 flex-1 space-y-2">
          <Label htmlFor="new-block-type">Add a section</Label>
          <select
            id="new-block-type"
            value={newType}
            onChange={(e) => setNewType(e.target.value as BlockType)}
            className={`${controlClass} min-h-11`}
          >
            {BLOCK_TYPES.map((type) => (
              <option key={type} value={type}>
                {blockDefinitions[type].label}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">{blockDefinitions[newType].description}</p>
        </div>
        <Button type="button" variant="outline" onClick={add} disabled={blocks.length >= 40}>
          <Icon icon={Plus} size="sm" /> Add section
        </Button>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-3 backdrop-blur lg:left-64">
        <div className="container-page flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={saveDraft}
            disabled={pending || !dirty}
          >
            Save draft
          </Button>
          <Button asChild variant="outline">
            <a href={`/preview/${pageKey}`} target="_blank" rel="noopener noreferrer">
              Preview
            </a>
          </Button>
          <Button type="button" onClick={publish} disabled={pending || !hasUnpublished}>
            Publish
          </Button>
          {hasUnpublished && savedDraft !== published && !dirty && (
            <Button type="button" variant="ghost" onClick={discard} disabled={pending}>
              Discard draft changes
            </Button>
          )}
          <span className="text-sm">
            {dirty
              ? "Unsaved changes"
              : hasUnpublished
                ? "Draft differs from live page"
                : "Live page is up to date"}
          </span>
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
    </div>
  );
}
