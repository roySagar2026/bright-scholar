import { describe, expect, it } from "vitest";
import { categoryLabel, firstParagraphWordCount } from "./answer";

describe("firstParagraphWordCount", () => {
  it("counts only the first paragraph", () => {
    expect(firstParagraphWordCount("One two three.\n\nFour five six seven.")).toBe(3);
  });

  it("ignores leading blank space and handles empty text", () => {
    expect(firstParagraphWordCount("\n\n  Hello there  ")).toBe(2);
    expect(firstParagraphWordCount("   ")).toBe(0);
  });
});

describe("categoryLabel", () => {
  it("makes readable labels", () => {
    expect(categoryLabel("admissions")).toBe("Admissions");
    expect(categoryLabel("school-safety")).toBe("School safety");
    expect(categoryLabel("")).toBe("General");
  });
});
