import { parseSimpleText } from "@/lib/blocks/simple-text";
import { cn } from "@/lib/utils";

export function SimpleTextBody({ text, className }: { text: string; className?: string }) {
  const nodes = parseSimpleText(text);

  return (
    <div className={cn("space-y-4 text-lg leading-relaxed", className)}>
      {nodes.map((node, index) => {
        if (node.type === "heading") {
          return (
            <h3 key={index} className="pt-2 font-display text-2xl font-bold text-primary">
              {node.text}
            </h3>
          );
        }
        if (node.type === "list") {
          return (
            <ul key={index} className="list-disc space-y-1.5 pl-6 marker:text-gold">
              {node.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="whitespace-pre-line">
            {node.text}
          </p>
        );
      })}
    </div>
  );
}
