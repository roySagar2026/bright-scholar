import { isRealDate } from "./forms/dates";

export function formatIst(date: Date): string {
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatIstSortable(date: Date): string {
  return date.toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" });
}

export function formatDateOnly(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.toLocaleDateString("en-IN", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateIst(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function toIstInputValue(date: Date): string {
  return date.toLocaleString("sv-SE", { timeZone: "Asia/Kolkata" }).slice(0, 16).replace(" ", "T");
}

export function fromIstInputValue(value: string): Date {
  return new Date(`${value}:00+05:30`);
}

export function isIstInputValue(value: string): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) &&
    isRealDate(value.slice(0, 10)) &&
    !Number.isNaN(fromIstInputValue(value).getTime())
  );
}

export function toIstDateValue(date: Date): string {
  return date.toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
}

export function isIstDateValue(value: string): boolean {
  return isRealDate(value);
}

export function formatTimeIst(date: Date): string {
  return date.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
  });
}

export const formatDayIst = (date: Date): string =>
  date.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric" });

export const formatMonthIst = (date: Date): string =>
  date.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", month: "short" });

export function toIstIsoString(date: Date): string {
  return `${toIstInputValue(date)}:00+05:30`;
}
