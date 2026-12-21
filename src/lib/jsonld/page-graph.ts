import "server-only";
import type { PageBlock, pages } from "@/db/schema";
import { blockDefinitions } from "@/lib/blocks/registry";
import { toParagraphs } from "@/lib/blocks/simple-text";
import { getVisibleFaqs } from "@/lib/collections/faqs";
import type { notices } from "@/db/schema";
import { publicEnv } from "@/lib/env.public";
import { getPublishedPage } from "@/lib/pages/queries";
import { absoluteUrl, pagePath } from "@/lib/seo/urls";
import { getSiteSettings } from "@/lib/site/settings";
import {
  buildBreadcrumbNode,
  buildFaqNode,
  buildGraph,
  buildNewsArticleNode,
  buildSchoolNode,
  buildWebPageNode,
  buildWebSiteNode,
  type SchoolFacts,
} from "./build";
import { schoolFactsFrom } from "./facts";

type PageRow = typeof pages.$inferSelect;
type NoticeRow = typeof notices.$inferSelect;

const siteUrl = () => publicEnv.NEXT_PUBLIC_SITE_URL;

export async function getSchoolFacts(): Promise<SchoolFacts> {
  const [settings, home] = await Promise.all([getSiteSettings(), getPublishedPage("")]);
  return schoolFactsFrom(settings, home?.seoDescription ?? null);
}

const plainText = (answer: string) => toParagraphs(answer).join(" ").replace(/\s+/g, " ").trim();

/** The FAQs a page actually shows: one list per visible FAQ section, merged without duplicates. */
async function collectVisibleFaqs(blocks: PageBlock[]) {
  const categories = new Set<string>();
  for (const block of blocks) {
    if (!block.visible || block.type !== "faqSection") continue;
    const parsed = blockDefinitions.faqSection.schema.safeParse(block.data);
    if (parsed.success) categories.add(parsed.data.category);
  }

  const seen = new Set<string>();
  const result: { question: string; answer: string }[] = [];
  for (const category of categories) {
    for (const faq of await getVisibleFaqs(category)) {
      if (seen.has(faq.id)) continue;
      seen.add(faq.id);
      result.push({ question: faq.question, answer: plainText(faq.answer) });
    }
  }
  return result;
}

const PAGE_TYPES = { about: "AboutPage", contact: "ContactPage" } as const;

/** The full graph for a published page: school, website, page, breadcrumb and FAQs. */
export async function getPageGraph(page: PageRow) {
  const facts = await getSchoolFacts();
  const path = pagePath(page.slug);
  const url = absoluteUrl(page.canonicalUrl ?? path, siteUrl());

  const crumbs =
    page.slug === ""
      ? []
      : [
          { name: "Home", url: absoluteUrl("/", siteUrl()) },
          { name: page.title, url },
        ];
  const breadcrumb = buildBreadcrumbNode(url, crumbs);

  return buildGraph([
    buildSchoolNode(facts),
    buildWebSiteNode(facts),
    buildWebPageNode(facts, {
      type: PAGE_TYPES[page.key as keyof typeof PAGE_TYPES] ?? "WebPage",
      url,
      name: page.seoTitle ?? page.title,
      description: page.seoDescription,
      dateModified: page.publishedAt ?? page.updatedAt,
      hasBreadcrumb: breadcrumb !== null,
    }),
    breadcrumb,
    buildFaqNode(url, await collectVisibleFaqs(page.publishedBlocks)),
  ]);
}

export async function getNoticeGraph(notice: NoticeRow, imageUrl: string | null) {
  const facts = await getSchoolFacts();
  const url = absoluteUrl(`/notices/${notice.slug}`, siteUrl());
  const published = notice.publishedAt ?? notice.createdAt;
  const breadcrumb = buildBreadcrumbNode(url, [
    { name: "Home", url: absoluteUrl("/", siteUrl()) },
    { name: "Notices", url: absoluteUrl("/notices", siteUrl()) },
    { name: notice.title, url },
  ]);

  return buildGraph([
    buildSchoolNode(facts),
    buildWebSiteNode(facts),
    buildWebPageNode(facts, {
      type: "WebPage",
      url,
      name: notice.title,
      description: notice.excerpt,
      dateModified: notice.updatedAt,
      hasBreadcrumb: breadcrumb !== null,
    }),
    breadcrumb,
    buildNewsArticleNode(facts, {
      url,
      headline: notice.title,
      description: notice.excerpt,
      imageUrl: imageUrl ? absoluteUrl(imageUrl, siteUrl()) : null,
      datePublished: published,
      dateModified: notice.updatedAt,
    }),
  ]);
}

export async function getAlbumGraph(title: string, slug: string, description: string | null) {
  const facts = await getSchoolFacts();
  const url = absoluteUrl(`/gallery/${slug}`, siteUrl());
  const breadcrumb = buildBreadcrumbNode(url, [
    { name: "Home", url: absoluteUrl("/", siteUrl()) },
    { name: "Gallery", url: absoluteUrl("/gallery", siteUrl()) },
    { name: title, url },
  ]);

  return buildGraph([
    buildSchoolNode(facts),
    buildWebSiteNode(facts),
    buildWebPageNode(facts, {
      type: "WebPage",
      url,
      name: title,
      description,
      hasBreadcrumb: breadcrumb !== null,
    }),
    breadcrumb,
  ]);
}
