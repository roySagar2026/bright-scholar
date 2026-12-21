import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { media, siteSettings } from "@/db/schema";
import { requireRole } from "@/lib/auth/guards";
import { toMediaItem } from "@/lib/media/service";
import type { SiteSettingsInput } from "@/lib/validation/site-settings";
import { SettingsForm } from "./settings-form";

export const metadata = { title: "Site settings" };

export default async function SettingsPage() {
  await requireRole("admin");
  const db = getDb();

  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
  const mediaRows = await db.select().from(media).orderBy(desc(media.createdAt)).limit(200);

  if (!row) {
    return (
      <p role="alert" className="rounded-lg bg-destructive/10 p-4 text-destructive">
        Site settings are missing. Run <code>pnpm db:seed</code> and reload.
      </p>
    );
  }

  const defaults: SiteSettingsInput = {
    schoolName: row.schoolName,
    tagline: row.tagline ?? "",
    address: row.address ?? "",
    addressLocality: row.addressLocality ?? "",
    addressRegion: row.addressRegion ?? "",
    postalCode: row.postalCode ?? "",
    googleBusinessUrl: row.googleBusinessUrl ?? "",
    foundedYear: row.foundedYear ? String(row.foundedYear) : "",
    accreditation: row.accreditation ?? "",
    mapEmbedUrl: row.mapEmbedUrl ?? "",
    footerText: row.footerText ?? "",
    darkModeEnabled: row.darkModeEnabled,
    logoLightId: row.logoLightId,
    logoDarkId: row.logoDarkId,
    faviconId: row.faviconId,
    phones: row.phones.map((value) => ({ value })),
    emails: row.emails.map((value) => ({ value })),
    socialLinks: row.socialLinks.map((link) => ({
      platform: link.platform as SiteSettingsInput["socialLinks"][number]["platform"],
      url: link.url,
    })),
    topBarItems: row.topBarItems.map((item) => ({ ...item, href: item.href ?? "" })),
    brandColors: {
      primary: row.brandColors.primary ?? "#0f2f66",
      accent: row.brandColors.accent ?? "#f5b50a",
      trust: row.brandColors.trust ?? "#0b7a6e",
    },
    quickContact: {
      countryCode: row.qcCountryCode,
      callNumber: row.qcCallNumber,
      whatsappNumber: row.qcWhatsappNumber,
      schoolEmail: row.qcSchoolEmail,
      whatsappMessage: row.qcWhatsappMessage,
      emailPrefill: row.qcEmailPrefill,
      emailSubject: row.qcEmailSubject,
      emailBody: row.qcEmailBody,
      showEmail: row.qcShowEmail,
      showCall: row.qcShowCall,
      showWhatsapp: row.qcShowWhatsapp,
      floatingPosition: row.qcFloatingPosition,
    },
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Site settings</h1>
        <p className="text-muted-foreground">
          These details appear in the top bar, header and footer of every page.
        </p>
      </header>
      <SettingsForm defaults={defaults} mediaItems={mediaRows.map(toMediaItem)} />
    </div>
  );
}
