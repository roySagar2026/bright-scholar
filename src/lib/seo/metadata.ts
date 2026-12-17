import "server-only";
import type { Metadata } from "next";
import { env } from "@/lib/env";
import { publicEnv } from "@/lib/env.public";
import { getSiteSettings } from "@/lib/site/settings";
import { getDefaultOgImageUrl } from "./queries";
import { absoluteUrl } from "./urls";

interface BuildArgs {
  path: string;
  title: string;
  seoTitle?: string | null;
  description?: string | null;
  canonical?: string | null;
  noindex?: boolean;
  imageUrl?: string | null;
  type?: "website" | "article";
  publishedTime?: Date | null;
}

export async function buildMetadata(args: BuildArgs): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = publicEnv.NEXT_PUBLIC_SITE_URL;

  const customTitle = args.seoTitle?.trim();
  const shownTitle = customTitle || `${args.title} | ${settings.schoolName}`;
  const description =
    args.description?.trim() ||
    [settings.schoolName + (settings.tagline ? `: ${settings.tagline}` : ""), settings.address]
      .filter(Boolean)
      .join(". ");

  const canonical = args.canonical?.trim() || args.path;
  const canonicalUrl = absoluteUrl(canonical, siteUrl);
  const image = args.imageUrl ?? (await getDefaultOgImageUrl());
  const imageUrl = image ? absoluteUrl(image, siteUrl) : null;

  const indexable = env.APP_ENV === "production" && !args.noindex;

  const common = {
    siteName: settings.schoolName,
    locale: "en_IN",
    title: shownTitle,
    description,
    url: canonicalUrl,
    images: imageUrl ? [{ url: imageUrl, alt: args.title }] : undefined,
  };

  return {
    title: customTitle ? { absolute: customTitle } : args.title,
    description,
    alternates: { canonical },
    robots: indexable
      ? {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
        }
      : { index: false, follow: false },
    openGraph:
      args.type === "article"
        ? { ...common, type: "article", publishedTime: args.publishedTime?.toISOString() }
        : { ...common, type: "website" },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title: shownTitle,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}
