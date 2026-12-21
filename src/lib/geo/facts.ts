import { formatInr } from "@/lib/fees";
import type { SchoolFacts } from "@/lib/jsonld/build";
import { absoluteUrl } from "@/lib/seo/urls";

export interface FactsInput {
  facts: SchoolFacts;
  classes: {
    name: string;
    ageLabel: string;
    shortDescription: string;
    monthlyTuition: number | null;
  }[];
  admissionDates: { title: string; when: string }[];
  accreditation: string | null;
  lastUpdated: Date | null;
}

export interface FactStatement {
  text: string;
  sourcePath: string;
  sourceLabel: string;
}

export interface FactsModel {
  schoolName: string;
  siteUrl: string;
  summary: string;
  glance: { label: string; value: string; href?: string }[];
  classes: { name: string; ageLabel: string; description: string }[];
  statements: FactStatement[];
  profiles: { label: string; url: string }[];
  lastUpdated: Date | null;
}

/** Text that is still demo or placeholder content must never be presented as a fact. */
export const isPlaceholderText = (text: string): boolean => /^demo\b/i.test(text.trim());

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export function buildFactsModel(input: FactsInput): FactsModel {
  const { facts, classes } = input;
  const place = [facts.locality, facts.region].filter(Boolean).join(", ");
  const first = classes[0];
  const last = classes[classes.length - 1];

  let range = "";
  if (first && last && classes.length > 1) {
    range = ` for children from ${first.name} (${first.ageLabel}) to ${last.name} (${last.ageLabel})`;
  } else if (first) {
    range = ` for children in ${first.name} (${first.ageLabel})`;
  }
  const summary = `${facts.schoolName} is a school${place ? ` in ${place}, India` : ""}${range}.`;

  const fullAddress = [facts.streetAddress, facts.locality, facts.region, facts.postalCode]
    .filter(Boolean)
    .join(", ");

  const glance: FactsModel["glance"] = [
    { label: "Name", value: facts.schoolName },
    { label: "Type", value: "School" },
  ];
  if (place) glance.push({ label: "Location", value: place });
  if (fullAddress) glance.push({ label: "Address", value: fullAddress });
  if (first && last) {
    glance.push({
      label: "Classes",
      value:
        classes.length > 1
          ? `${first.name} to ${last.name} (${classes.length} classes)`
          : first.name,
    });
  }
  if (facts.telephone)
    glance.push({ label: "Phone", value: facts.telephone, href: `tel:${facts.telephone}` });
  if (facts.email)
    glance.push({ label: "Email", value: facts.email, href: `mailto:${facts.email}` });
  if (facts.whatsappUrl)
    glance.push({ label: "WhatsApp", value: "Message the school", href: facts.whatsappUrl });
  glance.push({ label: "Website", value: facts.siteUrl.replace(/\/$/, ""), href: facts.siteUrl });
  if (facts.foundedYear) glance.push({ label: "Founded", value: String(facts.foundedYear) });

  const statements: FactStatement[] = [];

  statements.push({
    text: `${facts.schoolName} is a school${place ? ` in ${place}, India` : ""}.`,
    sourcePath: "/about",
    sourceLabel: "About us",
  });
  if (facts.foundedYear) {
    statements.push({
      text: `The school was founded in ${facts.foundedYear}.`,
      sourcePath: "/about",
      sourceLabel: "About us",
    });
  }
  if (fullAddress) {
    statements.push({
      text: `The school is located at ${fullAddress}.`,
      sourcePath: "/contact",
      sourceLabel: "Contact",
    });
  }
  if (classes.length > 0) {
    const list = classes.map((item) => `${item.name} (${item.ageLabel})`).join(", ");
    statements.push({
      text: `The school teaches ${classes.length} ${classes.length === 1 ? "class" : "classes"}: ${list}.`,
      sourcePath: "/academics/course",
      sourceLabel: "Courses",
    });
  }

  const priced = classes.filter(
    (item): item is typeof item & { monthlyTuition: number } => item.monthlyTuition !== null,
  );
  if (priced.length > 0 && priced.length === classes.length) {
    const sorted = [...priced].sort((a, b) => a.monthlyTuition - b.monthlyTuition);
    const low = sorted[0];
    const high = sorted[sorted.length - 1];
    if (low && high) {
      const range =
        low.monthlyTuition === high.monthlyTuition
          ? `Monthly tuition is ${formatInr(low.monthlyTuition)}.`
          : `Monthly tuition ranges from ${formatInr(low.monthlyTuition)} (${low.name}) to ${formatInr(high.monthlyTuition)} (${high.name}).`;
      statements.push({
        text: `${range} Fees can change each session, so the school office confirms the current amounts.`,
        sourcePath: "/academics/fees",
        sourceLabel: "Fee structure",
      });
    }
  }

  if (input.admissionDates.length > 0) {
    for (const date of input.admissionDates) {
      statements.push({
        text: `${date.title}: ${date.when}.`,
        sourcePath: "/admissions",
        sourceLabel: "Admissions",
      });
    }
  } else {
    statements.push({
      text: "Parents can apply for admission online through the application form on the admissions page.",
      sourcePath: "/admissions",
      sourceLabel: "Admissions",
    });
  }

  const contact = [
    facts.telephone ? `phone ${facts.telephone}` : null,
    facts.email ? `email ${facts.email}` : null,
  ].filter(Boolean);
  if (contact.length > 0) {
    statements.push({
      text: `The school can be contacted by ${contact.join(" or ")}.`,
      sourcePath: "/contact",
      sourceLabel: "Contact",
    });
  }

  if (input.accreditation && !isPlaceholderText(input.accreditation)) {
    statements.push({
      text: input.accreditation.trim(),
      sourcePath: "/about",
      sourceLabel: "About us",
    });
  }

  return {
    schoolName: facts.schoolName,
    siteUrl: facts.siteUrl,
    summary,
    glance,
    classes: classes.map((item) => ({
      name: item.name,
      ageLabel: item.ageLabel,
      description: item.shortDescription,
    })),
    statements,
    profiles: facts.sameAs.map((url) => ({ label: hostOf(url), url })),
    lastUpdated: input.lastUpdated,
  };
}

/** The same facts as plain Markdown, for llms-full.txt. */
export function factsToMarkdown(model: FactsModel): string {
  const lines: string[] = [
    `# ${model.schoolName}: key facts`,
    "",
    `> ${model.summary}`,
    "",
    "## At a glance",
    "",
  ];
  for (const item of model.glance) lines.push(`- ${item.label}: ${item.value}`);

  if (model.classes.length > 0) {
    lines.push("", "## Classes", "");
    for (const item of model.classes)
      lines.push(`- ${item.name} (${item.ageLabel}): ${item.description}`);
  }

  lines.push("", "## Facts and their sources", "");
  for (const statement of model.statements) {
    lines.push(
      `- ${statement.text} Source: [${statement.sourceLabel}](${absoluteUrl(statement.sourcePath, model.siteUrl)})`,
    );
  }

  if (model.profiles.length > 0) {
    lines.push("", "## Official profiles", "");
    for (const profile of model.profiles) lines.push(`- [${profile.label}](${profile.url})`);
  }

  if (model.lastUpdated)
    lines.push("", `Last updated: ${model.lastUpdated.toISOString().slice(0, 10)}`);
  return lines.join("\n");
}
