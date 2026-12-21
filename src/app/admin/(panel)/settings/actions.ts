"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireRole } from "@/lib/auth/guards";
import { siteSettingsSchema } from "@/lib/validation/site-settings";
import { extractMapEmbedUrl } from "@/lib/site/map-url";

export type SaveResult = { ok: true } | { ok: false; error: string };

export async function saveSiteSettingsAction(input: unknown): Promise<SaveResult> {
  const user = await requireRole("admin");

  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }
  const v = parsed.data;

  const values = {
    schoolName: v.schoolName,
    tagline: v.tagline || null,
    address: v.address || null,
    addressLocality: v.addressLocality || null,
    addressRegion: v.addressRegion || null,
    postalCode: v.postalCode || null,
    googleBusinessUrl: v.googleBusinessUrl || null,
    foundedYear: v.foundedYear ? Number(v.foundedYear) : null,
    accreditation: v.accreditation || null,
    mapEmbedUrl: extractMapEmbedUrl(v.mapEmbedUrl),
    footerText: v.footerText || null,
    darkModeEnabled: v.darkModeEnabled,
    logoLightId: v.logoLightId,
    logoDarkId: v.logoDarkId,
    faviconId: v.faviconId,
    phones: v.phones.map((p) => p.value),
    emails: v.emails.map((e) => e.value),
    socialLinks: v.socialLinks,
    topBarItems: v.topBarItems.map((item) => ({
      type: item.type,
      label: item.label,
      ...(item.href ? { href: item.href } : {}),
    })),
    brandColors: v.brandColors,
    qcCountryCode: v.quickContact.countryCode,
    qcCallNumber: v.quickContact.callNumber,
    qcWhatsappNumber: v.quickContact.whatsappNumber,
    qcSchoolEmail: v.quickContact.schoolEmail,
    qcWhatsappMessage: v.quickContact.whatsappMessage,
    qcEmailPrefill: v.quickContact.emailPrefill,
    qcEmailSubject: v.quickContact.emailSubject,
    qcEmailBody: v.quickContact.emailBody,
    qcShowEmail: v.quickContact.showEmail,
    qcShowCall: v.quickContact.showCall,
    qcShowWhatsapp: v.quickContact.showWhatsapp,
    qcFloatingPosition: v.quickContact.floatingPosition,
  };

  const db = getDb();
  try {
    const [before] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);

    await db
      .insert(siteSettings)
      .values({ id: 1, ...values })
      .onConflictDoUpdate({ target: siteSettings.id, set: values });

    const changed = (Object.keys(values) as (keyof typeof values)[]).filter(
      (key) => JSON.stringify(before?.[key]) !== JSON.stringify(values[key]),
    );
    await writeAudit({
      userId: user.id,
      action: "settings_update",
      entity: "site_settings",
      entityId: "1",
      summary:
        changed.length > 0
          ? `Updated site settings: ${changed.join(", ")}`
          : "Saved site settings (no changes)",
      changes: { fields: changed },
    });
  } catch (error) {
    const code =
      (error as { code?: string })?.code ?? (error as { cause?: { code?: string } })?.cause?.code;
    if (code === "23503") {
      return { ok: false, error: "One of the selected images no longer exists. Choose it again." };
    }
    console.error("Saving site settings failed", error);
    return { ok: false, error: "Could not save. Please try again." };
  }

  revalidatePath("/", "layout");
  return { ok: true };
}
