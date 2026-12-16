import { describe, expect, it } from "vitest";
import { ageInYears, getSessionOptions, isRealDate } from "./dates";

describe("isRealDate", () => {
  it("accepts real dates and rejects impossible ones", () => {
    expect(isRealDate("2022-02-28")).toBe(true);
    expect(isRealDate("2022-02-31")).toBe(false);
    expect(isRealDate("22-02-28")).toBe(false);
    expect(isRealDate("not a date")).toBe(false);
  });
});

describe("ageInYears", () => {
  const now = new Date(2026, 11, 16); // 16 Dec 2026

  it("counts completed years", () => {
    expect(ageInYears("2022-12-16", now)).toBe(4);
    expect(ageInYears("2022-12-17", now)).toBe(3);
    expect(ageInYears("2020-01-01", now)).toBe(6);
  });

  it("is negative for dates in the future", () => {
    expect(ageInYears("2027-01-01", now)).toBeLessThan(0);
  });
});

describe("getSessionOptions", () => {
  it("returns the current and upcoming session around the April start", () => {
    expect(getSessionOptions(new Date(2026, 11, 16))).toEqual(["2026-27", "2027-28"]);
    expect(getSessionOptions(new Date(2027, 1, 10))).toEqual(["2026-27", "2027-28"]);
    expect(getSessionOptions(new Date(2027, 3, 2))).toEqual(["2027-28", "2028-29"]);
  });

  it("formats the century boundary", () => {
    expect(getSessionOptions(new Date(2099, 5, 1))).toEqual(["2099-00", "2100-01"]);
  });
});
