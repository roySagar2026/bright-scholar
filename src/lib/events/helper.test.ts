import { describe, expect, it } from "vitest";
import {
  describeWhen,
  googleCalendarUrl,
  isUpcoming,
  jsonLdDates,
  parseEventDate,
} from "./helpers";

const timed = {
  startsAt: parseEventDate("2026-12-20T09:30", false), // 04:00 UTC
  endsAt: parseEventDate("2026-12-20T12:30", false),
  isAllDay: false,
};

const range = {
  startsAt: parseEventDate("2027-01-01", true),
  endsAt: parseEventDate("2027-03-31", true),
  isAllDay: true,
};

describe("isUpcoming", () => {
  it("keeps a timed event until its end time", () => {
    expect(isUpcoming(timed, new Date("2026-12-20T06:00:00Z"))).toBe(true); // 11:30 India time
    expect(isUpcoming(timed, new Date("2026-12-20T07:31:00Z"))).toBe(false);
  });

  it("gives a timed event without an end 3 hours", () => {
    const open = { ...timed, endsAt: null };
    expect(isUpcoming(open, new Date("2026-12-20T06:30:00Z"))).toBe(true);
    expect(isUpcoming(open, new Date("2026-12-20T07:30:01Z"))).toBe(false);
  });

  it("keeps an all-day range until its last day has ended", () => {
    expect(isUpcoming(range, new Date("2027-03-31T10:00:00Z"))).toBe(true);
    expect(isUpcoming(range, new Date("2027-03-31T19:00:00Z"))).toBe(false); // already 1 April in India
  });

  it("treats a single all-day event as lasting that day", () => {
    const day = { startsAt: parseEventDate("2027-01-10", true), endsAt: null, isAllDay: true };
    expect(isUpcoming(day, new Date("2027-01-10T15:00:00Z"))).toBe(true);
    expect(isUpcoming(day, new Date("2027-01-10T19:00:00Z"))).toBe(false);
  });
});

describe("describeWhen", () => {
  it("describes a same-day timed event", () => {
    const when = describeWhen(timed);
    expect(when.date).toContain("20 Dec 2026");
    expect(when.time).toMatch(/9:30\s?(am|AM) to 12:30\s?(pm|PM)/);
  });

  it("describes an all-day range without a time", () => {
    const when = describeWhen(range);
    expect(when.date).toBe("1 Jan 2027 to 31 Mar 2027");
    expect(when.time).toBeNull();
  });

  it("shows only the start when there is no end", () => {
    const when = describeWhen({ ...timed, endsAt: null });
    expect(when.time).toMatch(/9:30/);
    expect(when.time).not.toContain("to");
  });
});

describe("jsonLdDates", () => {
  it("uses plain dates for all-day events and drops a same-day end", () => {
    expect(jsonLdDates(range)).toEqual({ startDate: "2027-01-01", endDate: "2027-03-31" });
    expect(
      jsonLdDates({ startsAt: range.startsAt, endsAt: range.startsAt, isAllDay: true }),
    ).toEqual({
      startDate: "2027-01-01",
      endDate: undefined,
    });
  });

  it("uses India-time stamps for timed events", () => {
    expect(jsonLdDates(timed)).toEqual({
      startDate: "2026-12-20T09:30:00+05:30",
      endDate: "2026-12-20T12:30:00+05:30",
    });
  });
});

describe("googleCalendarUrl", () => {
  it("builds UTC times for timed events", () => {
    const url = new URL(
      googleCalendarUrl({ ...timed, title: "Open day", location: "School campus" }),
    );
    expect(url.origin + url.pathname).toBe("https://calendar.google.com/calendar/render");
    expect(url.searchParams.get("text")).toBe("Open day");
    expect(url.searchParams.get("dates")).toBe("20261220T040000Z/20261220T070000Z");
    expect(url.searchParams.get("location")).toBe("School campus");
  });

  it("ends all-day events on the day after the last day", () => {
    const url = new URL(googleCalendarUrl({ ...range, title: "Admissions" }));
    expect(url.searchParams.get("dates")).toBe("20270101/20270401");
  });

  it("defaults a timed event without an end to one hour", () => {
    const url = new URL(googleCalendarUrl({ ...timed, endsAt: null, title: "x" }));
    expect(url.searchParams.get("dates")).toBe("20261220T040000Z/20261220T050000Z");
  });
});
