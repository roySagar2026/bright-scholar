import { describe, expect, it } from "vitest";
import { uniqueIds, wrapIndex } from "./utils";

describe("wrapIndex", () => {
  it("wraps forwards and backwards", () => {
    expect(wrapIndex(5, 5)).toBe(0);
    expect(wrapIndex(-1, 5)).toBe(4);
    expect(wrapIndex(2, 5)).toBe(2);
  });

  it("is safe for an empty list", () => {
    expect(wrapIndex(3, 0)).toBe(0);
  });
});

describe("uniqueIds", () => {
  it("keeps the first occurrence and the order", () => {
    expect(uniqueIds(["a", "b", "a", "c", "b"])).toEqual(["a", "b", "c"]);
  });
});
