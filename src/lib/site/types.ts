import type { SocialLink, TopBarItem } from "@/db/schema";
import type { QuickContactSettings } from "./quick-contact";

export interface SiteImage {
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
}

export interface SiteSettings {
  schoolName: string;
  tagline: string | null;
  address: string | null;
  addressLocality: string | null;
  addressRegion: string | null;
  postalCode: string | null;
  googleBusinessUrl: string | null;
  foundedYear: number | null;
  accreditation: string | null;
  mapEmbedUrl: string | null;
  phones: string[];
  emails: string[];
  socialLinks: SocialLink[];
  topBarItems: TopBarItem[];
  brandColors: Record<string, string>;
  footerText: string | null;
  darkModeEnabled: boolean;
  logoLight: SiteImage | null;
  logoDark: SiteImage | null;
  favicon: SiteImage | null;
  quickContact: QuickContactSettings | null;
}

export interface NavNode {
  id: string;
  label: string;
  href: string;
  opensInNewTab: boolean;
  children: NavNode[];
}
