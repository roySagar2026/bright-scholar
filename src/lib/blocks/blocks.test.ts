import { describe, expect, it } from "vitest";
import { collectMediaIds } from "./media-ids";
import { parseBlocks } from "./parse";
import { blockDefinitions, MAX_SLIDER_PHOTOS } from "./registry";

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

describe("block defaults", () => {
  it.each([
    "hero",
    "featureStrip",
    "about",
    "facilitiesGrid",
    "classesShowcase",
    "ctaBanner",
    "galleryStrip",
    "testimonialsSlider",
    "founderStory",
    "schoolOverview",
    "leadershipTeam",
    "quickContactRow",
    "photoSlider",
    "courseDetails",
    "feeStructure",
    "syllabusAccordion",
    "facilitiesDetail",
    "admissionForm",
    "contactSection",
    "galleryAlbums",
    "noticesList",
    "faqSection",
    "answerSection",
    "eventsList",
  ] as const)("%s defaults pass their own schema", (type) => {
    expect(blockDefinitions[type].schema.safeParse(blockDefinitions[type].defaults).success).toBe(
      true,
    );
  });
});

describe("hero validation", () => {
  const base = blockDefinitions.hero.defaults;
  const block = (data: Record<string, unknown>) => [
    { id: uuid(1), type: "hero", visible: true, data },
  ];

  it("rejects javascript: links", () => {
    expect(parseBlocks(block({ ...base, primaryHref: "javascript:alert(1)" })).ok).toBe(false);
  });

  it("rejects protocol-relative links", () => {
    expect(parseBlocks(block({ ...base, secondaryHref: "//evil.com" })).ok).toBe(false);
  });

  it("accepts an empty image and a real media id", () => {
    expect(parseBlocks(block({ ...base, imageId: "" })).ok).toBe(true);
    expect(parseBlocks(block({ ...base, imageId: uuid(2) })).ok).toBe(true);
  });

  it("rejects an image id that is not a UUID", () => {
    expect(parseBlocks(block({ ...base, imageId: "not-an-id" })).ok).toBe(false);
  });

  it("requires a headline", () => {
    expect(parseBlocks(block({ ...base, headline: "  " })).ok).toBe(false);
  });
});

describe("featureStrip validation", () => {
  it("rejects unknown icons and empty lists", () => {
    const item = { icon: "NotAnIcon", title: "A", text: "" };
    expect(
      parseBlocks([{ id: uuid(1), type: "featureStrip", visible: true, data: { items: [item] } }])
        .ok,
    ).toBe(false);
    expect(
      parseBlocks([{ id: uuid(1), type: "featureStrip", visible: true, data: { items: [] } }]).ok,
    ).toBe(false);
  });
});

describe("collectMediaIds", () => {
  it("finds image ids in visible and hidden sections, ignoring blanks and text fields", () => {
    const blocks = [
      {
        id: uuid(1),
        type: "hero",
        visible: true,
        data: { ...blockDefinitions.hero.defaults, imageId: uuid(10) },
      },
      {
        id: uuid(2),
        type: "about",
        visible: true,
        data: { ...blockDefinitions.about.defaults, imageId: uuid(10) },
      },
      {
        id: uuid(3),
        type: "about",
        visible: false,
        data: { ...blockDefinitions.about.defaults, imageId: uuid(11) },
      },
      {
        id: uuid(4),
        type: "about",
        visible: true,
        data: { ...blockDefinitions.about.defaults, imageId: "" },
      },
      {
        id: uuid(5),
        type: "richText",
        visible: true,
        data: { heading: "x", body: "y", width: "wide" },
      },
    ];
    expect(collectMediaIds(blocks).sort()).toEqual([uuid(10), uuid(11)]);
  });

  it("ignores unknown section types", () => {
    expect(
      collectMediaIds([
        { id: uuid(1), type: "mystery", visible: true, data: { imageId: uuid(9) } },
      ]),
    ).toEqual([]);
  });
});

describe("galleryStrip", () => {
  const base = blockDefinitions.galleryStrip.defaults;
  const block = (data: Record<string, unknown>) => [
    { id: uuid(1), type: "galleryStrip", visible: true, data },
  ];

  it("accepts up to 8 photos and rejects more", () => {
    const eight = Array.from({ length: 8 }, (_, i) => uuid(20 + i));
    expect(parseBlocks(block({ ...base, photos: eight })).ok).toBe(true);
    expect(parseBlocks(block({ ...base, photos: [...eight, uuid(99)] })).ok).toBe(false);
  });

  it("rejects photo ids that are not UUIDs", () => {
    expect(parseBlocks(block({ ...base, photos: ["nope"] })).ok).toBe(false);
  });

  it("collects every photo id for loading", () => {
    const blocks = [
      {
        id: uuid(1),
        type: "galleryStrip",
        visible: true,
        data: { ...base, photos: [uuid(30), uuid(31), uuid(30)] },
      },
    ];
    expect(collectMediaIds(blocks).sort()).toEqual([uuid(30), uuid(31)]);
  });
});

describe("about page sections", () => {
  const one = (type: string, data: Record<string, unknown>) => [
    { id: uuid(1), type, visible: true, data },
  ];

  it("requires the founder story text", () => {
    const base = blockDefinitions.founderStory.defaults;
    expect(parseBlocks(one("founderStory", { ...base, body: "  " })).ok).toBe(false);
  });

  it("collects the founder photo id", () => {
    const base = blockDefinitions.founderStory.defaults;
    expect(collectMediaIds(one("founderStory", { ...base, imageId: uuid(40) }))).toEqual([
      uuid(40),
    ]);
  });

  it("limits school overview highlights to 4", () => {
    const base = blockDefinitions.schoolOverview.defaults;
    const five = Array.from({ length: 5 }, (_, i) => ({ value: String(i), label: "x" }));
    expect(parseBlocks(one("schoolOverview", { ...base, stats: five })).ok).toBe(false);
  });
});

describe("photoSlider", () => {
  const base = blockDefinitions.photoSlider.defaults;
  const block = (data: Record<string, unknown>) => [
    { id: uuid(1), type: "photoSlider", visible: true, data },
  ];

  it("allows an empty slider and up to the maximum number of photos", () => {
    expect(parseBlocks(block(base)).ok).toBe(true);
    const most = Array.from({ length: MAX_SLIDER_PHOTOS }, (_, i) => uuid(100 + i));
    expect(parseBlocks(block({ ...base, photos: most })).ok).toBe(true);
    expect(parseBlocks(block({ ...base, photos: [...most, uuid(999)] })).ok).toBe(false);
  });

  it("still accepts sliders saved before the heading fields existed", () => {
    const result = parseBlocks(block({ photos: [], caption: "", autoplay: "on" }));
    expect(result.ok).toBe(true);
    if (result.ok)
      expect(result.blocks[0]?.data).toMatchObject({ heading: "", eyebrow: "", intro: "" });
  });

  it("accepts a heading, for use as a home page section", () => {
    expect(
      parseBlocks(block({ ...base, heading: "A Day at Our School", eyebrow: "Campus life" })).ok,
    ).toBe(true);
    expect(parseBlocks(block({ ...base, heading: "x".repeat(101) })).ok).toBe(false);
  });

  it("only accepts on or off for autoplay", () => {
    expect(parseBlocks(block({ ...base, autoplay: "yes" })).ok).toBe(false);
  });

  it("collects slider photo ids", () => {
    expect(collectMediaIds(block({ ...base, photos: [uuid(60), uuid(61)] })).sort()).toEqual([
      uuid(60),
      uuid(61),
    ]);
  });
});

describe("faqSection", () => {
  const base = blockDefinitions.faqSection.defaults;
  const block = (data: Record<string, unknown>) => [
    { id: uuid(1), type: "faqSection", visible: true, data },
  ];

  it("accepts an empty category or a clean one", () => {
    expect(parseBlocks(block({ ...base, category: "" })).ok).toBe(true);
    expect(parseBlocks(block({ ...base, category: "admissions" })).ok).toBe(true);
  });

  it("rejects categories with capitals, spaces or symbols", () => {
    expect(parseBlocks(block({ ...base, category: "Admissions" })).ok).toBe(false);
    expect(parseBlocks(block({ ...base, category: "a b" })).ok).toBe(false);
  });
});

describe("noticesList", () => {
  const base = blockDefinitions.noticesList.defaults;
  const block = (data: Record<string, unknown>) => [
    { id: uuid(1), type: "noticesList", visible: true, data },
  ];

  it("only accepts the allowed counts", () => {
    expect(parseBlocks(block({ ...base, count: "6" })).ok).toBe(true);
    expect(parseBlocks(block({ ...base, count: "100" })).ok).toBe(false);
  });
});

describe("answerSection", () => {
  const base = blockDefinitions.answerSection.defaults;
  const block = (data: Record<string, unknown>) => [
    { id: uuid(1), type: "answerSection", visible: true, data },
  ];

  it("ships a default answer of 40 to 60 words", () => {
    const words = base.answer.split(/\s+/).filter(Boolean).length;
    expect(words).toBeGreaterThanOrEqual(40);
    expect(words).toBeLessThanOrEqual(60);
  });

  it("requires a question and an answer", () => {
    expect(parseBlocks(block({ ...base, question: "Hi?" })).ok).toBe(false);
    expect(parseBlocks(block({ ...base, answer: "  " })).ok).toBe(false);
  });

  it("rejects unsafe source links", () => {
    expect(parseBlocks(block({ ...base, sourceUrl: "javascript:alert(1)" })).ok).toBe(false);
    expect(parseBlocks(block({ ...base, sourceUrl: "https://example.com/report" })).ok).toBe(true);
  });
});

describe("eventsList", () => {
  const base = blockDefinitions.eventsList.defaults;
  const block = (data: Record<string, unknown>) => [
    { id: uuid(1), type: "eventsList", visible: true, data },
  ];

  it("accepts the allowed filters and counts", () => {
    expect(parseBlocks(block({ ...base, filter: "admission", count: "3" })).ok).toBe(true);
  });

  it("rejects unknown filters, counts and unsafe links", () => {
    expect(parseBlocks(block({ ...base, filter: "holiday" })).ok).toBe(false);
    expect(parseBlocks(block({ ...base, count: "50" })).ok).toBe(false);
    expect(parseBlocks(block({ ...base, ctaHref: "javascript:alert(1)" })).ok).toBe(false);
  });
});
