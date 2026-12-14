export function splitAgeLabel(label: string): { big: string; rest: string } {
  const trimmed = label.trim();
  const match = trimmed.match(/^(\d+(?:[-–]\d+)?\+?)\s*(.*)$/);
  if (!match) return { big: trimmed, rest: "" };
  return { big: match[1] ?? trimmed, rest: match[2] ?? "" };
}
