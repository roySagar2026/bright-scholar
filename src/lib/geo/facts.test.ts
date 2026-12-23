import { describe, expect, it } from "vitest";
import type { SchoolFacts } from "@/lib/jsonld/build";
import { buildFactsModel, factsToMarkdown, type FactsInput, isPlaceholderText } from "./facts";

const facts: SchoolFacts = {
  schoolName: "AGM INTL SCHOOL",
  siteUrl: "https://www.brightscholar.example/",
  description: null,
  logoUrl: null,
  streetAddress: "Demo Road",
  locality: "Cooch Behar",
  region: "West Bengal",
  postalCode: "736101",
  telephone: "+919876543210",
  email: "info@brightscholar.example",
  whatsappUrl: "https://wa.me/919876543210",
  sameAs: ["https://www.facebook.com/brightscholar"],
  foundedYear: 2010,
};

const input: FactsInput = {
  facts,
  classes: [
    {
      name: "Play Group",
      ageLabel: "2+ years",
      shortDescription: "First steps",
      monthlyTuition: 1800,
    },
    {
      name: "Standard II",
      ageLabel: "6+ years",
      shortDescription: "Growing independence",
      monthlyTuition: 2800,
    },
  ],
  admissionDates: [{ title: "Admissions open for 2027-28", when: "1 Jan 2027 to 31 Mar 2027" }],
  accreditation: "Affiliated with the demo board, number 123.",
  lastUpdated: new Date("2026-12-16T00:00:00Z"),
};

describe("isPlaceholderText", () => {
  it("spots demo text", () => {
    expect(isPlaceholderText("Demo text: will be added")).toBe(true);
    expect(isPlaceholderText("  demo")).toBe(true);
    expect(isPlaceholderText("Affiliated with a real board")).toBe(false);
  });
});

describe("buildFactsModel", () => {
  const model = buildFactsModel(input);
  const text = model.statements.map((s) => s.text).join(" ");

  it("summarises the school and its age range", () => {
    expect(model.summary).toBe(
      "AGM INTL SCHOOL is a school in Cooch Behar, West Bengal, India for children from Play Group (2+ years) to Standard II (6+ years).",
    );
  });

  it("lists the key facts at a glance", () => {
    const labels = model.glance.map((item) => item.label);
    expect(labels).toEqual(
      expect.arrayContaining([
        "Name",
        "Location",
        "Address",
        "Classes",
        "Phone",
        "Email",
        "WhatsApp",
        "Website",
        "Founded",
      ]),
    );
    expect(model.glance.find((item) => item.label === "Phone")?.href).toBe("tel:+919876543210");
  });

  it("gives every statement a source page", () => {
    for (const statement of model.statements) {
      expect(statement.sourcePath.startsWith("/")).toBe(true);
      expect(statement.sourceLabel).toBeTruthy();
    }
  });

  it("states classes, fees, admissions, contact and affiliation", () => {
    expect(text).toContain("teaches 2 classes: Play Group (2+ years), Standard II (6+ years)");
    expect(text).toContain("Monthly tuition ranges from");
    expect(text).toContain("Admissions open for 2027-28: 1 Jan 2027 to 31 Mar 2027.");
    expect(text).toContain("contacted by phone +919876543210 or email info@brightscholar.example");
    expect(text).toContain("Affiliated with the demo board, number 123.");
  });

  it("never publishes placeholder affiliation text", () => {
    const hidden = buildFactsModel({
      ...input,
      accreditation: "Demo text: details will be added by the school.",
    });
    const hiddenText = hidden.statements.map((s) => s.text).join(" ");
    expect(hiddenText).not.toContain("Demo text");
    expect(hiddenText).not.toContain("details will be added");
  });

  it("leaves out fees unless every class has a price", () => {
    const partial = buildFactsModel({
      ...input,
      classes: [{ ...input.classes[0]!, monthlyTuition: null }, input.classes[1]!],
    });
    expect(partial.statements.map((s) => s.text).join(" ")).not.toContain("Monthly tuition");
  });

  it("falls back to a generic admission statement", () => {
    const none = buildFactsModel({ ...input, admissionDates: [] });
    expect(none.statements.map((s) => s.text).join(" ")).toContain("apply for admission online");
  });

  it("copes with missing details", () => {
    const sparse = buildFactsModel({
      ...input,
      facts: {
        ...facts,
        telephone: null,
        email: null,
        whatsappUrl: null,
        locality: null,
        region: null,
        streetAddress: null,
        postalCode: null,
        foundedYear: null,
        sameAs: [],
      },
      classes: [],
      accreditation: null,
    });
    expect(sparse.summary).toBe("AGM INTL SCHOOL is a school.");
    expect(sparse.glance.map((item) => item.label)).toEqual(["Name", "Type", "Website"]);
  });
});

describe("factsToMarkdown", () => {
  const markdown = factsToMarkdown(buildFactsModel(input));

  it("starts with a title and a summary quote", () => {
    const lines = markdown.split("\n");
    expect(lines[0]).toBe("# AGM INTL SCHOOL: key facts");
    expect(lines[2]).toMatch(/^> AGM INTL SCHOOL is a school/);
  });

  it("links each statement to its absolute source URL", () => {
    expect(markdown).toContain(
      "Source: [Courses](https://www.brightscholar.example/academics/course)",
    );
    expect(markdown).toContain("## Official profiles");
    expect(markdown).toContain("Last updated: 2026-12-16");
  });
});
