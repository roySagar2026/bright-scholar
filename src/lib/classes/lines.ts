export function linesFromText(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function linesToText(lines: string[]): string {
  return lines.join("\n");
}
