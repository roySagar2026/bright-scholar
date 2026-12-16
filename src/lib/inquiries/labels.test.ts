import { describe, expect, it } from "vitest";
import { parseReference, referenceFor } from "./labels";

describe("referenceFor", () => {
  it("uses the first 6 characters of the id, upper-cased", () => {
    expect(referenceFor("3f9a1c22-0000-4000-8000-000000000000")).toBe("BS-3F9A1C");
  });
});

describe("parseReference", () => {
  it("reads references with or without the prefix and dash", () => {
    expect(parseReference("BS-3F9A1C")).toBe("3f9a1c");
    expect(parseReference("bs3f9a1c")).toBe("3f9a1c");
    expect(parseReference(" 3f9a1c ")).toBe("3f9a1c");
  });

  it("returns null for anything else", () => {
    expect(parseReference("Anita")).toBeNull();
    expect(parseReference("BS-12")).toBeNull();
    expect(parseReference("BS-ZZZZZZ")).toBeNull();
  });
});
