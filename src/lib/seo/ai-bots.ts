export type BotGroup = "search" | "user" | "training";

export interface AiBot {
  name: string;
  operator: string;
  group: BotGroup;
  note?: string;
}

export const AI_BOTS: readonly AiBot[] = [
  {
    name: "OAI-SearchBot",
    operator: "OpenAI",
    group: "search",
    note: "Finds pages for ChatGPT search.",
  },
  {
    name: "Claude-SearchBot",
    operator: "Anthropic",
    group: "search",
    note: "Finds pages for Claude search.",
  },
  {
    name: "PerplexityBot",
    operator: "Perplexity",
    group: "search",
    note: "Finds pages for Perplexity answers.",
  },
  {
    name: "ChatGPT-User",
    operator: "OpenAI",
    group: "user",
    note: "Opens a page when a ChatGPT user asks about it. May ignore robots.txt.",
  },
  {
    name: "Claude-User",
    operator: "Anthropic",
    group: "user",
    note: "Opens a page when a Claude user asks about it. May ignore robots.txt.",
  },
  {
    name: "Perplexity-User",
    operator: "Perplexity",
    group: "user",
    note: "Opens a page when a Perplexity user asks about it. May ignore robots.txt.",
  },
  {
    name: "GPTBot",
    operator: "OpenAI",
    group: "training",
    note: "Collects data to train OpenAI models.",
  },
  {
    name: "ClaudeBot",
    operator: "Anthropic",
    group: "training",
    note: "Collects data to train Claude models.",
  },
  {
    name: "anthropic-ai",
    operator: "Anthropic",
    group: "training",
    note: "An older Anthropic crawler name.",
  },
  {
    name: "Google-Extended",
    operator: "Google",
    group: "training",
    note: "A setting for Gemini training. It does not affect Google Search.",
  },
  {
    name: "Applebot-Extended",
    operator: "Apple",
    group: "training",
    note: "A setting for Apple AI training. It does not affect Siri or Spotlight search.",
  },
  {
    name: "CCBot",
    operator: "Common Crawl",
    group: "training",
    note: "Builds an open dataset that many AI models use.",
  },
  {
    name: "Bytespider",
    operator: "ByteDance",
    group: "training",
    note: "Crawler for ByteDance AI products.",
  },
  { name: "meta-externalagent", operator: "Meta", group: "training", note: "Crawler for Meta AI." },
];

export const BOT_NAMES: string[] = AI_BOTS.map((bot) => bot.name);

export const GROUP_LABELS: Record<BotGroup, { title: string; description: string }> = {
  search: {
    title: "AI search and answers",
    description:
      "These help your school show up when people ask AI tools questions. Blocking them reduces your visibility.",
  },
  user: {
    title: "AI assistants fetching a page on request",
    description: "These open a page only when a person asks an AI tool about it.",
  },
  training: {
    title: "AI model training",
    description:
      "These collect pages to train future AI models. Blocking them does not remove you from AI answers.",
  },
};

export type PresetId = "allow-all" | "no-training" | "block-all";

const namesIn = (...groups: BotGroup[]) =>
  AI_BOTS.filter((bot) => groups.includes(bot.group)).map((bot) => bot.name);

export const PRESETS: Record<PresetId, { label: string; description: string; blocked: string[] }> =
  {
    "allow-all": {
      label: "Allow all AI tools",
      description:
        "The most visibility. Every AI search tool, assistant and training crawler may read the public pages.",
      blocked: [],
    },
    "no-training": {
      label: "Appear in AI answers, but block AI training",
      description:
        "AI tools can find and quote the school, while model-training crawlers are asked to stay away.",
      blocked: namesIn("training"),
    },
    "block-all": {
      label: "Block all AI tools",
      description:
        "Asks every AI crawler to stay away. The school will mostly not appear in AI answers.",
      blocked: namesIn("search", "user", "training"),
    },
  };

/** Keeps only known crawler names, without duplicates, in a stable order. */
export function sanitizeBlocked(names: string[]): string[] {
  const wanted = new Set(names);
  return BOT_NAMES.filter((name) => wanted.has(name));
}

export function detectPreset(blocked: string[]): PresetId | "custom" {
  const current = sanitizeBlocked(blocked).join(",");
  for (const [id, preset] of Object.entries(PRESETS) as [PresetId, (typeof PRESETS)[PresetId]][]) {
    if (sanitizeBlocked(preset.blocked).join(",") === current) return id;
  }
  return "custom";
}

/** The robots.txt lines these choices produce, for the admin preview. */
export function robotsPreview(blocked: string[]): string {
  const clean = sanitizeBlocked(blocked);
  if (clean.length === 0)
    return "No AI crawler is blocked. They follow the general rules for all visitors.";
  return clean.map((name) => `User-agent: ${name}\nDisallow: /`).join("\n\n");
}
