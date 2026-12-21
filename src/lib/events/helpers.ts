import {
  formatDateIst,
  formatTimeIst,
  fromIstInputValue,
  toIstDateValue,
  toIstIsoString,
} from "@/lib/format";

export interface EventTimes {
  startsAt: Date;
  endsAt: Date | null;
  isAllDay: boolean;
}

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export const parseEventDate = (value: string, allDay: boolean): Date =>
  fromIstInputValue(allDay ? `${value}T00:00` : value);

export function isUpcoming(event: EventTimes, now: Date = new Date()): boolean {
  if (event.isAllDay) {
    const lastDay = event.endsAt ?? event.startsAt;
    return now.getTime() < lastDay.getTime() + DAY;
  }
  const end = event.endsAt ?? new Date(event.startsAt.getTime() + 3 * HOUR);
  return now.getTime() <= end.getTime();
}

export function describeWhen(event: EventTimes): { date: string; time: string | null } {
  const startDay = toIstDateValue(event.startsAt);

  if (event.isAllDay) {
    const spansDays = event.endsAt && toIstDateValue(event.endsAt) !== startDay;
    return {
      date:
        spansDays && event.endsAt
          ? `${formatDateIst(event.startsAt)} to ${formatDateIst(event.endsAt)}`
          : formatDateIst(event.startsAt),
      time: null,
    };
  }

  if (!event.endsAt)
    return { date: formatDateIst(event.startsAt), time: formatTimeIst(event.startsAt) };

  if (toIstDateValue(event.endsAt) === startDay) {
    return {
      date: formatDateIst(event.startsAt),
      time: `${formatTimeIst(event.startsAt)} to ${formatTimeIst(event.endsAt)}`,
    };
  }

  return {
    date: `${formatDateIst(event.startsAt)}, ${formatTimeIst(event.startsAt)} to ${formatDateIst(event.endsAt)}, ${formatTimeIst(event.endsAt)}`,
    time: null,
  };
}

export function jsonLdDates(event: EventTimes): { startDate: string; endDate?: string } {
  if (event.isAllDay) {
    const start = toIstDateValue(event.startsAt);
    const end = event.endsAt ? toIstDateValue(event.endsAt) : undefined;
    return { startDate: start, endDate: end && end !== start ? end : undefined };
  }
  return {
    startDate: toIstIsoString(event.startsAt),
    endDate: event.endsAt ? toIstIsoString(event.endsAt) : undefined,
  };
}

const compactUtc = (date: Date) =>
  date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

function nextDayCompact(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10).replace(/-/g, "");
}

export function googleCalendarUrl(
  event: EventTimes & { title: string; description?: string | null; location?: string | null },
): string {
  let dates: string;
  if (event.isAllDay) {
    const start = toIstDateValue(event.startsAt);
    const last = toIstDateValue(event.endsAt ?? event.startsAt);
    dates = `${start.replace(/-/g, "")}/${nextDayCompact(last)}`;
  } else {
    const end = event.endsAt ?? new Date(event.startsAt.getTime() + HOUR);
    dates = `${compactUtc(event.startsAt)}/${compactUtc(end)}`;
  }

  const params = new URLSearchParams({ action: "TEMPLATE", text: event.title, dates });
  if (event.description) params.set("details", event.description);
  if (event.location) params.set("location", event.location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
