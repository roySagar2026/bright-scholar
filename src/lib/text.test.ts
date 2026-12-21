import { describe, expect, it } from "vitest";
import { countWords } from "./text";

describe("countWords", () => {
  it("counts words separated by any whitespace", () => {
    expect(countWords("One two  three\nfour")).toBe(4);
  });

  it("returns 0 for empty text", () => {
    expect(countWords("   \n ")).toBe(0);
  });
});
