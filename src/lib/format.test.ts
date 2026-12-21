import { describe, expect, it } from "vitest";
import {
  formatDateIst,
  formatTimeIst,
  fromIstInputValue,
  isIstDateValue,
  isIstInputValue,
  toIstDateValue,
  toIstInputValue,
  toIstIsoString,
} from "./format";

describe("India-time helpers", () => {
  it("converts a date to datetime-local text in India time", () => {
    expect(toIstInputValue(new Date("2026-12-16T08:30:00Z"))).toBe("2026-12-16T14:00");
  });

  it("reads typed text as India time", () => {
    expect(fromIstInputValue("2026-12-16T14:00").toISOString()).toBe("2026-12-16T08:30:00.000Z");
  });

  it("round-trips", () => {
    const date = new Date("2026-03-01T20:15:00Z");
    expect(fromIstInputValue(toIstInputValue(date)).toISOString()).toBe("2026-03-01T20:15:00.000Z");
  });

  it("validates the input format and real dates", () => {
    expect(isIstInputValue("2026-12-16T14:00")).toBe(true);
    expect(isIstInputValue("2026-13-45T99:99")).toBe(false);
    expect(isIstInputValue("2026-02-31T10:00")).toBe(false);
    expect(isIstInputValue("16/12/2026")).toBe(false);
    expect(isIstInputValue("")).toBe(false);
  });

  it("validates date-only values", () => {
    expect(isIstDateValue("2027-01-31")).toBe(true);
    expect(isIstDateValue("2027-02-30")).toBe(false);
    expect(isIstDateValue("2027-01-31T10:00")).toBe(false);
  });

  it("formats the India date, date value and time", () => {
    expect(formatDateIst(new Date("2026-12-16T20:00:00Z"))).toContain("17"); // already the 17th in India
    expect(toIstDateValue(new Date("2026-12-16T20:00:00Z"))).toBe("2026-12-17");
    expect(formatTimeIst(new Date("2026-12-20T04:00:00Z"))).toMatch(/9:30\s?(am|AM)/);
  });

  it("writes timed events with the India offset", () => {
    expect(toIstIsoString(new Date("2026-12-20T04:00:00Z"))).toBe("2026-12-20T09:30:00+05:30");
  });
});
