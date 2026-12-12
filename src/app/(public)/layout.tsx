import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TopBar } from "@/components/layout/top-bar";
import { QuickContact } from "@/components/quick-contact/quick-contact";
import { buildBrandCss } from "@/lib/site/format";
import { getSiteSettings } from "@/lib/site/settings";
import { QuickContactFromSettings } from "@/components/quick-contact/quick-contact-from-settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    applicationName: settings.schoolName,
    title: {
      default: settings.tagline
        ? `${settings.schoolName} | ${settings.tagline}`
        : settings.schoolName,
      template: `%s | ${settings.schoolName}`,
    },
    icons: settings.favicon ? { icon: settings.favicon.url } : undefined,
  };
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  const brandCss = buildBrandCss(settings.brandColors);

  return (
    <>
      {brandCss && <style dangerouslySetInnerHTML={{ __html: brandCss }} />}
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-background p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <TopBar />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      {/* Keeps the footer readable above the mobile Quick Contact bar (0 height on desktop). */}
      <div aria-hidden="true" className="h-[var(--quick-contact-offset)] bg-primary" />
      <QuickContactFromSettings variant="floating" />
    </>
  );
}
