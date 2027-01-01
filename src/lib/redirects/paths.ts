export interface RedirectRule {
  fromPath: string;
  toPath: string;
  statusCode: number;
}

export const isExternalUrl = (value: string): boolean => /^https:\/\//i.test(value);

export function normalizePath(input: string): string {
  let path = input.trim();
  try {
    path = decodeURIComponent(path);
  } catch {}
  path = path.split(/[?#]/)[0] ?? "";
  if (!path.startsWith("/")) path = `/${path}`;
  path = path.replace(/\/{2,}/g, "/");
  if (path.length > 1) path = path.replace(/\/+$/, "");
  return path.toLowerCase();
}

const RESERVED_PREFIXES = ["/admin", "/api", "/media", "/preview", "/_next"];
const RESERVED_EXACT = [
  "/sitemap.xml",
  "/robots.txt",
  "/llms.txt",
  "/llms-full.txt",
  "/about/facts",
  "/favicon.ico",
];

export function isReservedPath(input: string): boolean {
  const path = normalizePath(input);
  return (
    RESERVED_EXACT.includes(path) ||
    RESERVED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))
  );
}

export type Resolution = { to: string; status: 301 | 302 };

export function resolveRedirect(
  rules: RedirectRule[],
  path: string,
  maxHops = 10,
): Resolution | null {
  const byFrom = new Map(rules.map((rule) => [normalizePath(rule.fromPath), rule]));

  let current = normalizePath(path);
  const seen = new Set<string>();
  let last: RedirectRule | null = null;
  let permanent = true;

  for (let hops = 0; ; hops++) {
    const rule = byFrom.get(current);
    if (!rule) break;
    if (seen.has(current) || hops >= maxHops) return null;

    seen.add(current);
    last = rule;
    permanent = permanent && rule.statusCode === 301;
    if (isExternalUrl(rule.toPath)) break;
    current = normalizePath(rule.toPath);
  }

  return last ? { to: last.toPath, status: permanent ? 301 : 302 } : null;
}

export function findRuleProblem(existing: RedirectRule[], candidate: RedirectRule): string | null {
  const from = normalizePath(candidate.fromPath);
  const external = isExternalUrl(candidate.toPath);

  if (from === "/") return "The home page can't be redirected.";
  if (isReservedPath(from)) return "That address is used by the system, so it can't be redirected.";
  if (!external && isReservedPath(candidate.toPath))
    return "A redirect can't point into the admin or system areas.";
  if (!external && normalizePath(candidate.toPath) === from)
    return "The new address is the same as the old one.";
  if (existing.some((rule) => normalizePath(rule.fromPath) === from))
    return "A redirect from this address already exists.";
  if (resolveRedirect([...existing, candidate], from) === null)
    return "This would create a redirect loop.";
  return null;
}
