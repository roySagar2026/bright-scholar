import { describe, expect, it } from "vitest";
import { type EventInput, eventSchema } from "./events";

const timed: EventInput = {
  title: "Open day",
  kind: "open_day",
  description: "",
  allDay: false,
  startsAt: "2026-12-20T10:00",
  endsAt: "2026-12-20T13:00",
  venue: "",
  linkHref: "",
  isCancelled: false,
  isVisible: true,
};

const check = (patch: Partial<EventInput>) => eventSchema.safeParse({ ...timed, ...patch });

describe("eventSchema", () => {
  it("accepts a timed event, with or without an end", () => {
    expect(check({}).success).toBe(true);
    expect(check({ endsAt: "" }).success).toBe(true);
  });

  it("accepts an all-day range", () => {
    expect(check({ allDay: true, startsAt: "2027-01-01", endsAt: "2027-03-31" }).success).toBe(
      true,
    );
  });

  it("requires a start in the right format for the mode", () => {
    expect(check({ startsAt: "" }).success).toBe(false);
    expect(check({ allDay: true, startsAt: "2027-01-01T10:00" }).success).toBe(false);
    expect(check({ allDay: false, startsAt: "2027-01-01" }).success).toBe(false);
  });

  it("rejects impossible dates", () => {
    expect(check({ allDay: true, startsAt: "2027-02-30" }).success).toBe(false);
    expect(check({ startsAt: "2027-02-31T10:00" }).success).toBe(false);
  });

  it("rejects an end before the start", () => {
    expect(check({ endsAt: "2026-12-20T09:00" }).success).toBe(false);
    expect(check({ allDay: true, startsAt: "2027-03-31", endsAt: "2027-01-01" }).success).toBe(
      false,
    );
  });

  it("requires a title and a safe link", () => {
    expect(check({ title: "Hi" }).success).toBe(false);
    expect(check({ linkHref: "javascript:alert(1)" }).success).toBe(false);
    expect(check({ linkHref: "//evil.com" }).success).toBe(false);
    expect(check({ linkHref: "/admissions" }).success).toBe(true);
    expect(check({ linkHref: "https://example.com/form" }).success).toBe(true);
  });
});
