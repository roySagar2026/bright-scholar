import { describe, expect, it } from "vitest";
import { linesFromText, linesToText } from "./lines";

describe("lines helpers", () => {
  it("splits on new lines and drops blanks and spaces", () => {
    expect(linesFromText(" Phonics \n\n Rhymes\r\nStories ")).toEqual([
      "Phonics",
      "Rhymes",
      "Stories",
    ]);
  });

  it("round-trips", () => {
    expect(linesFromText(linesToText(["A", "B"]))).toEqual(["A", "B"]);
  });

  it("handles empty text", () => {
    expect(linesFromText("  \n ")).toEqual([]);
  });
});
