import { absoluteUrl } from "@/lib/seo/urls";

export interface LlmsInput {
  schoolName: string;
  siteUrl: string;
  summary: string;
  pages: { title: string; path: string; description: string | null }[];
  notices: { title: string; slug: string }[];
}

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

const entry = (title: string, url: string, description?: string | null) =>
  `- [${oneLine(title).replace(/[[\]]/g, "")}](${url})${description ? `: ${oneLine(description)}` : ""}`;

/** The proposed llms.txt format: H1 name, blockquote summary, then H2 sections of links. */
export function buildLlmsTxt(input: LlmsInput): string {
  const url = (path: string) => absoluteUrl(path, input.siteUrl);

  const lines: string[] = [
    `# ${oneLine(input.schoolName)}`,
    "",
    `> ${oneLine(input.summary)}`,
    "",
    "This is the official website. The links below are the best sources for accurate, current information about the school.",
  ];

  lines.push("", "## Key facts", "");
  lines.push(
    entry(
      `Key facts about ${input.schoolName}`,
      url("/about/facts"),
      "Location, classes and ages, contact details and admission dates, each with its source page.",
    ),
  );
  lines.push(
    entry(
      "Full text: facts and FAQs",
      url("/llms-full.txt"),
      "The key facts and every frequently asked question as plain text.",
    ),
  );

  if (input.pages.length > 0) {
    lines.push("", "## Pages", "");
    for (const page of input.pages) lines.push(entry(page.title, url(page.path), page.description));
  }

  if (input.notices.length > 0) {
    lines.push("", "## Latest notices", "");
    for (const notice of input.notices)
      lines.push(entry(notice.title, url(`/notices/${notice.slug}`)));
  }

  lines.push(
    "",
    "## Optional",
    "",
    entry("Sitemap", url("/sitemap.xml"), "Every public page on the site."),
  );
  return `${lines.join("\n")}\n`;
}
