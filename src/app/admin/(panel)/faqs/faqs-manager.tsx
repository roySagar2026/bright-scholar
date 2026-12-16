"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Icon } from "@/components/icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { categoryLabel, firstParagraphWordCount } from "@/lib/faqs/answer";
import { type FaqInput, faqSchema } from "@/lib/validation/faqs";
import { createFaqAction, deleteFaqAction, moveFaqAction, saveFaqAction } from "./actions";

type Item = FaqInput & { id: string };

const controlClass =
  "border-input bg-background w-full rounded-md border px-3 text-sm focus-visible:outline-2";

function FaqCard({
  item,
  index,
  total,
  categories,
}: {
  item: Item;
  index: number;
  total: number;
  categories: string[];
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
    formState: { errors, isDirty },
  } = useForm<FaqInput>({ resolver: zodResolver(faqSchema), defaultValues: defaults });
  const answer = useWatch({ control, name: "answer" });
  const words = firstParagraphWordCount(answer);

  const save = handleSubmit((values) => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveFaqAction(id, values);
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

  const good = words >= 40 && words <= 60;

  return (
    <li className="rounded-xl border bg-card shadow-soft">
      <details>
        <summary className="flex min-h-14 cursor-pointer flex-wrap items-center gap-2 p-3">
          <span className="font-semibold">{defaults.question}</span>
          <Badge variant="secondary">{categoryLabel(defaults.category)}</Badge>
          {!defaults.isVisible && <Badge variant="outline">Hidden</Badge>}
        </summary>

        <form onSubmit={save} noValidate className="space-y-5 border-t p-4">
          <div className="space-y-2">
            <Label htmlFor={`question-${id}`}>Question</Label>
            <Input id={`question-${id}`} {...register("question")} />
            {errors.question && (
              <p role="alert" className="text-sm text-destructive">
                {errors.question.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`answer-${id}`}>Answer</Label>
            <textarea
              id={`answer-${id}`}
              rows={5}
              className={`${controlClass} min-h-32 py-2`}
              {...register("answer")}
            />
            <p className={good ? "text-xs text-teal" : "text-xs text-muted-foreground"}>
              {good
                ? `Good: the first paragraph has ${words} words, ideal for search answers and voice assistants.`
                : `Tip: start with a direct answer of about 40-60 words, then add details. The first paragraph has ${words} words now.`}
            </p>
            {errors.answer && (
              <p role="alert" className="text-sm text-destructive">
                {errors.answer.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`category-${id}`}>Category</Label>
            <Input
              id={`category-${id}`}
              list={`categories-${id}`}
              className="sm:max-w-xs"
              {...register("category")}
            />
            <datalist id={`categories-${id}`}>
              {categories.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
            <p className="text-xs text-muted-foreground">
              For example: admissions, transport, safety, general.
            </p>
            {errors.category && (
              <p role="alert" className="text-sm text-destructive">
                {errors.category.message}
              </p>
            )}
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
              aria-label="Move this FAQ up"
              disabled={pending || index === 0}
              onClick={() => run(() => moveFaqAction(id, -1))}
            >
              <Icon icon={ArrowUp} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-11"
              aria-label="Move this FAQ down"
              disabled={pending || index === total - 1}
              onClick={() => run(() => moveFaqAction(id, 1))}
            >
              <Icon icon={ArrowDown} />
            </Button>
            {confirming ? (
              <>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={pending}
                  onClick={() => run(() => deleteFaqAction(id))}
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

export function FaqsManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const categories = [...new Set(items.map((item) => item.category))];

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          No FAQs yet. Add the first one below.
        </p>
      )}
      <ul className="space-y-3">
        {items.map((item, index) => (
          <FaqCard
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            categories={categories}
          />
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await createFaqAction();
            router.refresh();
          })
        }
      >
        <Icon icon={Plus} size="sm" /> Add FAQ
      </Button>
      <p className="text-sm text-muted-foreground">
        A new FAQ starts hidden. Open it, fill it in, tick &quot;Show on the website&quot; and save.
      </p>
    </div>
  );
}
