import { describe, expect, it } from "vitest";
import { parseBlocks } from "./parse";

const id = "7d9f3c1e-2b4a-4c8d-9e6f-1a2b3c4d5e6f";

const richText = (data: Record<string, unknown>, extra: Record<string, unknown> = {}) => ({
  id,
  type: "richText",
  visible: true,
  data,
  ...extra,
});

describe("parseBlocks", () => {
  it("accepts valid sections and trims their text", () => {
    const result = parseBlocks([
      richText({ heading: "  Welcome ", body: " Hello ", width: "narrow" }),
    ]);
    expect(result.ok).toBe(true);
    if (result.ok)
      expect(result.blocks[0]?.data).toMatchObject({ heading: "Welcome", body: "Hello" });
  });

  it("accepts an empty page", () => {
    expect(parseBlocks([])).toEqual({ ok: true, blocks: [] });
  });

  it("rejects unknown section types", () => {
    const result = parseBlocks([richText({}, { type: "nope" })]);
    expect(result).toEqual({ ok: false, error: "Section 1 has an unknown type." });
  });

  it("names the section and the problem when data is invalid", () => {
    const result = parseBlocks([
      richText({ heading: "x".repeat(121), body: "ok", width: "narrow" }),
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.error).toContain(
        "Section 1 (Text section): Heading must be 120 characters or fewer",
      );
  });

  it("requires body text", () => {
    const result = parseBlocks([richText({ heading: "H", body: "   ", width: "wide" })]);
    expect(result.ok).toBe(false);
  });

  it("rejects non-UUID ids", () => {
    expect(
      parseBlocks([richText({ heading: "", body: "x", width: "wide" }, { id: "abc" })]).ok,
    ).toBe(false);
  });

  it("limits the number of sections", () => {
    const many = Array.from({ length: 41 }, () =>
      richText({ heading: "", body: "x", width: "wide" }),
    );
    expect(parseBlocks(many).ok).toBe(false);
  });
});
