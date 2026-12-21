"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  AI_BOTS,
  type BotGroup,
  detectPreset,
  GROUP_LABELS,
  type PresetId,
  PRESETS,
  robotsPreview,
  sanitizeBlocked,
} from "@/lib/seo/ai-bots";
import { saveAiPolicyAction } from "./actions";

const GROUPS: BotGroup[] = ["search", "user", "training"];

export function AiCrawlersForm({ initialBlocked }: { initialBlocked: string[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(sanitizeBlocked(initialBlocked));
  const [blocked, setBlocked] = useState(saved);
  const [status, setStatus] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const preset = detectPreset(blocked);
  const dirty = blocked.join(",") !== saved.join(",");

  const toggle = (name: string, allowed: boolean) =>
    setBlocked((current) =>
      sanitizeBlocked(allowed ? current.filter((item) => item !== name) : [...current, name]),
    );

  const save = () => {
    setStatus(null);
    startTransition(async () => {
      const result = await saveAiPolicyAction(blocked);
      if (!result.ok) return setStatus({ type: "error", text: result.error });
      setSaved(blocked);
      setStatus({ type: "success", text: "Saved. The new rules are in robots.txt." });
      router.refresh();
    });
  };

  return (
    <div className="space-y-8 pb-24">
      <fieldset className="space-y-3 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
        <legend className="px-1 font-display text-xl font-bold">Quick choices</legend>
        {(Object.keys(PRESETS) as PresetId[]).map((id) => (
          <label
            key={id}
            className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-accent/60"
          >
            <input
              type="radio"
              name="preset"
              className="mt-1 size-5 shrink-0"
              checked={preset === id}
              onChange={() => setBlocked(sanitizeBlocked(PRESETS[id].blocked))}
            />
            <span>
              <span className="block font-semibold">{PRESETS[id].label}</span>
              <span className="text-sm text-muted-foreground">{PRESETS[id].description}</span>
            </span>
          </label>
        ))}
        {preset === "custom" && (
          <p className="text-sm font-medium">You have a custom mix of choices (see below).</p>
        )}
      </fieldset>

      {GROUPS.map((group) => (
        <fieldset
          key={group}
          className="space-y-3 rounded-xl border bg-card p-4 shadow-soft sm:p-6"
        >
          <legend className="px-1 font-display text-xl font-bold">
            {GROUP_LABELS[group].title}
          </legend>
          <p className="text-sm text-muted-foreground">{GROUP_LABELS[group].description}</p>
          <ul className="space-y-1">
            {AI_BOTS.filter((bot) => bot.group === group).map((bot) => {
              const allowed = !blocked.includes(bot.name);
              return (
                <li key={bot.name}>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
                    <input
                      type="checkbox"
                      className="mt-1 size-5 shrink-0"
                      checked={allowed}
                      onChange={(event) => toggle(bot.name, event.target.checked)}
                    />
                    <span>
                      <span className="font-semibold">{bot.name}</span>{" "}
                      <span className="text-sm text-muted-foreground">
                        ({bot.operator}) allowed
                      </span>
                      {bot.note && (
                        <span className="block text-sm text-muted-foreground">{bot.note}</span>
                      )}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}

      <section
        className="space-y-2 rounded-xl border bg-card p-4 shadow-soft sm:p-6"
        aria-label="Preview of the robots.txt rules"
      >
        <h2 className="font-display text-xl font-bold">What this adds to robots.txt</h2>
        <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-xs whitespace-pre-wrap">
          {robotsPreview(blocked)}
        </pre>
        <p className="text-xs text-muted-foreground">
          Everyone else, including Google and Bing search, follows the general rules and can read
          the public pages.
        </p>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 p-3 backdrop-blur lg:left-64">
        <div className="container-page flex flex-wrap items-center gap-3">
          <Button type="button" onClick={save} disabled={pending || !dirty}>
            {pending ? "Saving..." : "Save crawler rules"}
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
    </div>
  );
}
