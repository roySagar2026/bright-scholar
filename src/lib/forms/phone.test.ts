import { describe, expect, it } from "vitest";
import { isValidIndianMobile, normalizePhone } from "./phone";

describe("normalizePhone", () => {
  it.each([
    ["+91 98765 43210", "9876543210"],
    ["098765 43210", "9876543210"],
    ["98765-43210", "9876543210"],
    ["919876543210", "9876543210"],
  ])("normalises %s", (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });
});

describe("isValidIndianMobile", () => {
  it("accepts valid mobiles", () => {
    expect(isValidIndianMobile("+91 98765 43210")).toBe(true);
    expect(isValidIndianMobile("6123456789")).toBe(true);
  });

  it("rejects short, long and wrongly-prefixed numbers", () => {
    expect(isValidIndianMobile("12345")).toBe(false);
    expect(isValidIndianMobile("5876543210")).toBe(false);
    expect(isValidIndianMobile("98765432101")).toBe(false);
    expect(isValidIndianMobile("")).toBe(false);
  });
});
