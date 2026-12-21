import { desc, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { media } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { publicEnv } from "@/lib/env.public";
import { toMediaItem } from "@/lib/media/service";
import { getPageByKey } from "@/lib/pages/queries";
import { getDefaultOgImageUrl } from "@/lib/seo/queries";
import { pagePath } from "@/lib/seo/urls";
import { getSiteSettings } from "@/lib/site/settings";
import { SeoForm } from "./seo-form";
import { getPageGraph } from "@/lib/jsonld/page-graph";
import { JsonLdPreview } from "./jsonld-preview";

export const metadata = { title: "SEO settings" };

export default async function PageSeoPage({ params }: { params: Promise<{ key: string }> }) {
  await requireUser();
  const { key } = await params;
  if (!/^[a-z0-9-]+$/.test(key)) notFound();

  const page = await getPageByKey(key);
  if (!page) notFound();

  const db = getDb();
  const settings = await getSiteSettings();
  const graph = await getPageGraph(page);
  const latest = await db.select().from(media).orderBy(desc(media.createdAt)).limit(200);
  const missing =
    page.ogImageId && !latest.some((item) => item.id === page.ogImageId) ? [page.ogImageId] : [];
  const extra =
    missing.length > 0 ? await db.select().from(media).where(inArray(media.id, missing)) : [];

  const fallbackDescription = [
    settings.schoolName + (settings.tagline ? `: ${settings.tagline}` : ""),
    settings.address,
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <div className="space-y-6">
      <header>
        <Link
          href={`/admin/pages/${page.key}`}
          className="inline-flex min-h-11 items-center text-sm text-primary underline"
        >
          &larr; Back to the page editor
        </Link>
        <h1 className="font-display text-headline font-bold">SEO: {page.title}</h1>
        <p className="text-muted-foreground">
          How this page appears in Google and when it is shared. Changes go live as soon as you
          save.
        </p>
      </header>

      <SeoForm
        pageKey={page.key}
        pageTitle={page.title}
        path={pagePath(page.slug)}
        schoolName={settings.schoolName}
        siteUrl={publicEnv.NEXT_PUBLIC_SITE_URL}
        fallbackDescription={fallbackDescription}
        inheritedImageUrl={page.key === "home" ? null : await getDefaultOgImageUrl()}
        defaults={{
          seoTitle: page.seoTitle ?? "",
          seoDescription: page.seoDescription ?? "",
          canonicalUrl: page.canonicalUrl ?? "",
          ogImageId: page.ogImageId ?? "",
          noindex: page.noindex,
        }}
        mediaItems={[...latest, ...extra].map(toMediaItem)}
      />
      <JsonLdPreview data={graph} />
    </div>
  );
}
