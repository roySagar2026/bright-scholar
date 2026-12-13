import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { getPageByKey } from "@/lib/pages/queries";
import { PageBuilder } from "./page-builder";

export const metadata = { title: "Edit page" };

export default async function EditPage({ params }: { params: Promise<{ key: string }> }) {
  await requireUser();
  const { key } = await params;
  if (!/^[a-z0-9-]+$/.test(key)) notFound();

  const page = await getPageByKey(key);
  if (!page) notFound();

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
      </header>
      <PageBuilder
        pageKey={page.key}
        initialBlocks={page.draftBlocks}
        publishedBlocks={page.publishedBlocks}
      />
    </div>
  );
}
