import { describe, expect, it } from "vitest";
import { splitAgeLabel } from "./age-label";

describe("splitAgeLabel", () => {
  it("splits a number with a plus sign", () => {
    expect(splitAgeLabel("2+ years")).toEqual({ big: "2+", rest: "years" });
  });

  it("handles ranges", () => {
    expect(splitAgeLabel("3-4 years")).toEqual({ big: "3-4", rest: "years" });
  });

  it("handles a plain number", () => {
    expect(splitAgeLabel("5 years")).toEqual({ big: "5", rest: "years" });
  });

  it("keeps text without a leading number whole", () => {
    expect(splitAgeLabel("Kindergarten")).toEqual({ big: "Kindergarten", rest: "" });
  });
});
