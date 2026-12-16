export function isRealDate(iso: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

export function ageInYears(iso: string, now: Date = new Date()): number {
  const [year, month, day] = iso.split("-").map(Number) as [number, number, number];
  let age = now.getFullYear() - year;
  const monthNow = now.getMonth() + 1;
  const hadBirthday = monthNow > month || (monthNow === month && now.getDate() >= day);
  if (!hadBirthday) age -= 1;
  return age;
}

const label = (startYear: number) =>
  `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;

export function getSessionOptions(now: Date = new Date()): string[] {
  const startYear = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return [label(startYear), label(startYear + 1)];
}
