import "server-only";
import { and, asc, desc, eq, lte, max } from "drizzle-orm";
import { getDb } from "@/db";
import { classes, notices, pages, siteSettings } from "@/db/schema";
import { getUpcomingEvents } from "@/lib/collections/events";
import { getVisibleFaqs } from "@/lib/collections/faqs";
import { getClassesWithFees } from "@/lib/collections/queries";
import { describeWhen } from "@/lib/events/helpers";
import { headlineFee } from "@/lib/fees";
import { toParagraphs } from "@/lib/blocks/simple-text";
import { publicEnv } from "@/lib/env.public";
import {
  buildBreadcrumbNode,
  buildGraph,
  buildSchoolNode,
  buildWebPageNode,
  buildWebSiteNode,
} from "@/lib/jsonld/build";
import { getSchoolFacts } from "@/lib/jsonld/page-graph";
import { absoluteUrl, pagePath } from "@/lib/seo/urls";
import { getSiteSettings } from "@/lib/site/settings";
import { buildFactsModel, type FactsModel, factsToMarkdown } from "./facts";
import { buildLlmsTxt } from "./llms";

async function getLastUpdated(): Promise<Date | null> {
  try {
    const db = getDb();
    const [settings] = await db.select({ value: max(siteSettings.updatedAt) }).from(siteSettings);
    const [classRows] = await db.select({ value: max(classes.updatedAt) }).from(classes);
    const dates = [settings?.value, classRows?.value].filter(
      (value): value is Date => value instanceof Date,
    );
    return dates.length > 0 ? new Date(Math.max(...dates.map((date) => date.getTime()))) : null;
  } catch (error) {
    console.error("Failed to read last-updated dates", error);
    return null;
  }
}

export async function getFactsModel(): Promise<FactsModel> {
  const [facts, settings, classRows, admissionEvents, lastUpdated] = await Promise.all([
    getSchoolFacts(),
    getSiteSettings(),
    getClassesWithFees(),
    getUpcomingEvents("admission", 3),
    getLastUpdated(),
  ]);

  return buildFactsModel({
    facts,
    classes: classRows.map((item) => ({
      name: item.name,
      ageLabel: item.ageLabel,
      shortDescription: item.shortDescription,
      monthlyTuition: headlineFee(item.fees)?.amountInr ?? null,
    })),
    admissionDates: admissionEvents.map((event) => {
      const when = describeWhen(event);
      return { title: event.title, when: when.time ? `${when.date}, ${when.time}` : when.date };
    }),
    accreditation: settings.accreditation,
    lastUpdated,
  });
}

export async function getFactsPageData() {
  const [model, facts] = await Promise.all([getFactsModel(), getSchoolFacts()]);
  const siteUrl = publicEnv.NEXT_PUBLIC_SITE_URL;
  const url = absoluteUrl("/about/facts", siteUrl);

  const breadcrumb = buildBreadcrumbNode(url, [
    { name: "Home", url: absoluteUrl("/", siteUrl) },
    { name: "About", url: absoluteUrl("/about", siteUrl) },
    { name: "Key facts", url },
  ]);

  const graph = buildGraph([
    buildSchoolNode(facts),
    buildWebSiteNode(facts),
    buildWebPageNode(facts, {
      type: "AboutPage",
      url,
      name: `Key facts about ${model.schoolName}`,
      description: model.summary,
      dateModified: model.lastUpdated,
      hasBreadcrumb: breadcrumb !== null,
    }),
    breadcrumb,
  ]);

  return { model, graph };
}

export async function getLlmsText(): Promise<string> {
  const model = await getFactsModel();

  let pageRows: {
    slug: string;
    title: string;
    seoTitle: string | null;
    seoDescription: string | null;
  }[] = [];
  let noticeRows: { title: string; slug: string }[] = [];
  try {
    const db = getDb();
    [pageRows, noticeRows] = await Promise.all([
      db
        .select({
          slug: pages.slug,
          title: pages.title,
          seoTitle: pages.seoTitle,
          seoDescription: pages.seoDescription,
        })
        .from(pages)
        .where(and(eq(pages.status, "published"), eq(pages.noindex, false)))
        .orderBy(asc(pages.slug)),
      db
        .select({ title: notices.title, slug: notices.slug })
        .from(notices)
        .where(and(eq(notices.status, "published"), lte(notices.publishedAt, new Date())))
        .orderBy(desc(notices.publishedAt))
        .limit(5),
    ]);
  } catch (error) {
    console.error("Failed to build llms.txt data", error);
  }

  return buildLlmsTxt({
    schoolName: model.schoolName,
    siteUrl: model.siteUrl,
    summary: model.summary,
    pages: pageRows.map((row) => ({
      title: row.title,
      path: pagePath(row.slug),
      description: row.seoDescription,
    })),
    notices: noticeRows,
  });
}

export async function getLlmsFullText(): Promise<string> {
  const [model, faqs] = await Promise.all([getFactsModel(), getVisibleFaqs("")]);
  const parts = [factsToMarkdown(model)];

  if (faqs.length > 0) {
    parts.push("", "## Frequently asked questions", "");
    for (const faq of faqs) {
      parts.push(
        `### ${faq.question.replace(/\s+/g, " ").trim()}`,
        "",
        toParagraphs(faq.answer).join("\n\n"),
        "",
      );
    }
  }
  return `${parts.join("\n").trimEnd()}\n`;
}
