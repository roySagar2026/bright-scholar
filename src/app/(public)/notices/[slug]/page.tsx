import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SimpleTextBody } from "@/components/blocks/simple-text-body";
import { getBlockImages } from "@/lib/blocks/images";
import { getNoticeBySlug } from "@/lib/collections/notices";
import { formatDateIst } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { redirectIfRuleExists } from "@/lib/redirects/apply";
import { JsonLd } from "@/components/seo/json-ld";
import { getNoticeGraph } from "@/lib/jsonld/page-graph";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

const isValidSlug = (slug: string) => /^[a-z0-9-]+$/.test(slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const notice = isValidSlug(slug) ? await getNoticeBySlug(slug) : null;
  if (!notice) return {};

  const images = await getBlockImages(notice.imageId ? [notice.imageId] : []);
  const image = notice.imageId ? images.get(notice.imageId) : undefined;

  return buildMetadata({
    path: `/notices/${slug}`,
    title: notice.title,
    description: notice.excerpt,
    imageUrl: image?.url,
    type: "article",
    publishedTime: notice.publishedAt ?? notice.createdAt,
  });
}

export default async function NoticePage({ params }: Props) {
  const slug = (await params).slug;
  const notice = isValidSlug(slug) ? await getNoticeBySlug(slug) : null;
  if (!notice) {
    await redirectIfRuleExists(`/notices/${slug}`);
    notFound();
  }

  const images = await getBlockImages(notice.imageId ? [notice.imageId] : []);
  const image = notice.imageId ? images.get(notice.imageId) : undefined;
  const date = notice.publishedAt ?? notice.createdAt;
  const graph = await getNoticeGraph(notice, image?.url ?? null);
  const edited = notice.updatedAt.getTime() - date.getTime() > 24 * 60 * 60 * 1000;

  return (
    <>
      <JsonLd data={graph} />
      <div className="border-b bg-secondary/60">
        <div className="container-page space-y-3 py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="text-sm">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="inline-flex min-h-11 items-center text-primary underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/notices"
                  className="inline-flex min-h-11 items-center text-primary underline"
                >
                  Notices
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="max-w-3xl font-display text-headline font-extrabold text-primary">
            {notice.title}
          </h1>
          <p className="text-muted-foreground">
            Published <time dateTime={date.toISOString()}>{formatDateIst(date)}</time>
            {edited && (
              <>
                {" "}
                · Last updated{" "}
                <time dateTime={notice.updatedAt.toISOString()}>
                  {formatDateIst(notice.updatedAt)}
                </time>
              </>
            )}
          </p>
        </div>
      </div>

      <article className="container-page section-y">
        <div className="max-w-3xl space-y-8">
          {image && (
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-secondary">
              <Image
                src={image.url}
                alt={image.alt}
                fill
                priority
                sizes="(min-width: 1024px) 48rem, 100vw"
                className="object-cover"
              />
            </div>
          )}
          <SimpleTextBody text={notice.body} />
          <Link
            href="/notices"
            className="inline-flex min-h-11 items-center font-semibold text-primary underline"
          >
            &larr; All notices
          </Link>
        </div>
      </article>
    </>
  );
}
