import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageContent } from "@/components/blocks/page-content";
import { getPublishedPage } from "@/lib/pages/queries";
import { redirectIfRuleExists } from "@/lib/redirects/apply";
import { buildMetadata } from "@/lib/seo/metadata";
import { getMediaUrlById } from "@/lib/seo/queries";
import { pagePath } from "@/lib/seo/urls";
import { JsonLd } from "@/components/seo/json-ld";
import { getPageGraph } from "@/lib/jsonld/page-graph";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug?: string[] }> };

const slugOf = (parts?: string[]) => (parts ?? []).join("/");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = slugOf((await params).slug);
  const page = await getPublishedPage(slug);
  if (!page) return {};

  return buildMetadata({
    path: pagePath(slug),
    title: page.title,
    seoTitle: page.seoTitle,
    description: page.seoDescription,
    canonical: page.canonicalUrl,
    noindex: page.noindex,
    imageUrl: await getMediaUrlById(page.ogImageId),
  });
}

export default async function PublicPage({ params }: Props) {
  const slug = slugOf((await params).slug);
  const page = await getPublishedPage(slug);
  if (!page) {
    await redirectIfRuleExists(pagePath(slug));
    notFound();
  }

  const graph = await getPageGraph(page);

  return (
    <>
      <JsonLd data={graph} />
      <PageContent
        title={page.title}
        blocks={page.publishedBlocks}
        updatedAt={page.publishedAt ?? page.updatedAt}
      />
    </>
  );
}
