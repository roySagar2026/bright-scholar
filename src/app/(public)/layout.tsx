import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ThemeScript } from "@/components/layout/theme-script";
import { TopBar } from "@/components/layout/top-bar";
import { QuickContactFromSettings } from "@/components/quick-contact/quick-contact-from-settings";
import { buildBrandCss } from "@/lib/site/format";
import { getSiteSettings } from "@/lib/site/settings";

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
      {settings.darkModeEnabled && <ThemeScript />}
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-background p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <TopBar />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
      <QuickContactFromSettings variant="floating" />
    </>
  );
}
