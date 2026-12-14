import { describe, expect, it } from "vitest";
import { collectMediaIds } from "./media-ids";
import { parseBlocks } from "./parse";
import { blockDefinitions } from "./registry";

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

describe("block defaults", () => {
  it.each([
    "hero",
    "featureStrip",
    "about",
    "facilitiesGrid",
    "classesShowcase",
    "ctaBanner",
    "quickContactRow",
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
