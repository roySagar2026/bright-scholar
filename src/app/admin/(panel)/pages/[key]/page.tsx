import { desc } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { media } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { toMediaItem } from "@/lib/media/service";
import { getPageByKey } from "@/lib/pages/queries";
import { PageBuilder } from "./page-builder";

export const metadata = { title: "Edit page" };

export default async function EditPage({ params }: { params: Promise<{ key: string }> }) {
  await requireUser();
  const { key } = await params;
  if (!/^[a-z0-9-]+$/.test(key)) notFound();

  const page = await getPageByKey(key);
  if (!page) notFound();

  const mediaRows = await getDb().select().from(media).orderBy(desc(media.createdAt)).limit(200);

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/admin/pages"
          className="inline-flex min-h-11 items-center text-sm text-primary underline"
        >
          &larr; All pages
        </Link>
        <h1 className="font-display text-headline font-bold">{page.title}</h1>
        <p className="text-muted-foreground">
          Address: {page.slug ? `/${page.slug}` : "/ (home page)"}
        </p>
        <Link
          href={`/admin/pages/${page.key}/seo`}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline"
        >
          SEO settings for this page
        </Link>
      </header>
      <PageBuilder
        pageKey={page.key}
        initialBlocks={page.draftBlocks}
        publishedBlocks={page.publishedBlocks}
        mediaItems={mediaRows.map(toMediaItem)}
      />
    </div>
  );
}
