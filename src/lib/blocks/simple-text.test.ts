import { describe, expect, it } from "vitest";
import { parseSimpleText } from "./simple-text";

describe("parseSimpleText", () => {
  it("splits paragraphs on blank lines", () => {
    expect(parseSimpleText("One\n\nTwo")).toEqual([
      { type: "paragraph", text: "One" },
      { type: "paragraph", text: "Two" },
    ]);
  });

  it("keeps single line breaks inside a paragraph", () => {
    expect(parseSimpleText("Line A\nLine B")).toEqual([
      { type: "paragraph", text: "Line A\nLine B" },
    ]);
  });

  it("parses bullet lists and sub-headings", () => {
    expect(parseSimpleText("## Why us\n\n- Safe\n- Caring")).toEqual([
      { type: "heading", text: "Why us" },
      { type: "list", items: ["Safe", "Caring"] },
    ]);
  });

  it("treats HTML as plain text", () => {
    expect(parseSimpleText("<script>alert(1)</script>")).toEqual([
      { type: "paragraph", text: "<script>alert(1)</script>" },
    ]);
  });

  it("returns nothing for empty input", () => {
    expect(parseSimpleText("  \n\n  ")).toEqual([]);
  });
});
