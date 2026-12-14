export type SimpleTextNode =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] };

export function parseSimpleText(input: string): SimpleTextNode[] {
  return input
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk): SimpleTextNode => {
      const lines = chunk
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      const first = lines[0] ?? "";

      if (lines.length === 1 && first.startsWith("## ")) {
        return { type: "heading", text: first.slice(3).trim() };
      }
      if (lines.every((line) => line.startsWith("- "))) {
        return { type: "list", items: lines.map((line) => line.slice(2).trim()) };
      }
      return { type: "paragraph", text: lines.join("\n") };
    });
}

export function toParagraphs(input: string): string[] {
  return parseSimpleText(input).map((node) =>
    node.type === "list" ? node.items.join("\n") : node.text,
  );
}
