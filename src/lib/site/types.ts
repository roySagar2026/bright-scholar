import type { SocialLink, TopBarItem } from "@/db/schema";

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
}

export interface NavNode {
  id: string;
  label: string;
  href: string;
  opensInNewTab: boolean;
  children: NavNode[];
}
