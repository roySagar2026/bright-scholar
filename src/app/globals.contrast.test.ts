import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/site/contrast";

const css = readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");

function tokens(body: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const match of body.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi)) {
    if (match[1] && match[2]) map.set(match[1], match[2]);
  }
  return map;
}

const light = tokens(/:root\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "");
const dark = new Map([...light, ...tokens(/\.dark\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "")]);

/** [text color, background color] pairs the site actually uses. Text needs 4.5:1. */
const TEXT_PAIRS: [string, string][] = [
  ["foreground", "background"],
  ["foreground", "muted"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["accent-foreground", "accent"],
  ["muted-foreground", "background"],
  ["muted-foreground", "muted"],
  ["muted-foreground", "secondary"],
  ["primary", "background"],
  ["primary", "secondary"],
  ["teal", "background"],
  ["teal", "muted"],
  ["teal", "secondary"],
  ["teal-foreground", "teal"],
  ["gold-foreground", "gold"],
  ["whatsapp-foreground", "whatsapp"],
  ["destructive", "background"],
  ["brand-foreground", "brand"],
  ["gold", "brand"],
];

/** Outlines of form fields and the keyboard focus ring need 3:1. */
const UI_PAIRS: [string, string][] = [
  ["input", "background"],
  ["input", "card"],
  ["ring", "background"],
];

for (const [name, map] of [
  ["light", light],
  ["dark", dark],
] as const) {
  describe(`${name} theme contrast`, () => {
    it.each(TEXT_PAIRS)("%s on %s has at least 4.5:1", (foreground, background) => {
      const a = map.get(foreground);
      const b = map.get(background);
      expect(a, `--${foreground} is missing`).toBeDefined();
      expect(b, `--${background} is missing`).toBeDefined();
      expect(contrastRatio(a ?? "", b ?? "")).toBeGreaterThanOrEqual(4.5);
    });

    it.each(UI_PAIRS)("%s against %s has at least 3:1", (foreground, background) => {
      const a = map.get(foreground);
      const b = map.get(background);
      expect(a, `--${foreground} is missing`).toBeDefined();
      expect(b, `--${background} is missing`).toBeDefined();
      expect(contrastRatio(a ?? "", b ?? "")).toBeGreaterThanOrEqual(3);
    });
  });
}
