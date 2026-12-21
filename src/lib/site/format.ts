import type { TopBarItem } from "@/db/schema";

const HEX = /^#[0-9a-f]{6}$/i;

export function toTelDigits(phone: string): string {
  return phone.replace(/[^\d+Xx]/g, "");
}

export function resolveTopBarHref(item: TopBarItem): string | undefined {
  if (item.href) return item.href;
  if (item.type === "phone") return `tel:${toTelDigits(item.label)}`;
  if (item.type === "email") return `mailto:${item.label}`;
  return undefined;
}

export function buildBrandCss(colors: Record<string, string>): string {
  const rules: string[] = [];
  const { primary, accent, trust } = colors;
  if (primary && HEX.test(primary)) {
    rules.push(
      `--primary:${primary}`,
      `--brand:${primary}`,
      `--secondary-foreground:${primary}`,
      `--accent-foreground:${primary}`,
    );
  }
  if (accent && HEX.test(accent)) rules.push(`--gold:${accent}`);
  if (trust && HEX.test(trust)) rules.push(`--teal:${trust}`);
  return rules.length > 0 ? `:root:not(.dark){${rules.join(";")}}` : "";
}
