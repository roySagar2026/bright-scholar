"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireRole } from "@/lib/auth/guards";
import { detectPreset, PRESETS, sanitizeBlocked } from "@/lib/seo/ai-bots";

export type AiPolicyResult = { ok: true } | { ok: false; error: string };

const inputSchema = z.array(z.string().max(60)).max(50);

export async function saveAiPolicyAction(input: unknown): Promise<AiPolicyResult> {
  const user = await requireRole("admin");
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please reload the page and try again." };

  const blockedBots = sanitizeBlocked(parsed.data);
  const [row] = await getDb()
    .update(siteSettings)
    .set({ aiCrawlerPolicy: { allowAiCrawlers: blockedBots.length === 0, blockedBots } })
    .where(eq(siteSettings.id, 1))
    .returning({ id: siteSettings.id });
  if (!row) return { ok: false, error: "Site settings are missing. Run the seed and try again." };

  const preset = detectPreset(blockedBots);
  await writeAudit({
    userId: user.id,
    action: "ai_policy_update",
    entity: "site_settings",
    entityId: "1",
    summary:
      preset === "custom"
        ? `AI crawlers: custom, ${blockedBots.length} blocked (${blockedBots.join(", ")})`
        : `AI crawlers: ${PRESETS[preset].label}`,
  });

  revalidatePath("/robots.txt");
  revalidatePath("/admin/ai-crawlers");
  return { ok: true };
}
