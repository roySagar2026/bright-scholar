export function firstParagraphWordCount(text: string): number {
  const first = text
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .find(Boolean);
  return first ? (first.match(/\S+/g)?.length ?? 0) : 0;
}

export function categoryLabel(category: string): string {
  const text = category.replace(/-/g, " ").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "General";
}
