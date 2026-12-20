import "server-only";
import { permanentRedirect, redirect } from "next/navigation";
import { resolveRedirect } from "./paths";
import { getActiveRules } from "./queries";

export async function redirectIfRuleExists(path: string): Promise<void> {
  const resolution = resolveRedirect(await getActiveRules(), path);
  if (!resolution) return;
  if (resolution.status === 301) permanentRedirect(resolution.to);
  redirect(resolution.to);
}
