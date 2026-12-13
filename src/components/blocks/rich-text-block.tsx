import { parseSimpleText } from "@/lib/blocks/simple-text";
import type { RichTextData } from "@/lib/blocks/registry";
import { cn } from "@/lib/utils";

export function RichTextBlock({ data }: { data: RichTextData }) {
  const nodes = parseSimpleText(data.body);

  return (
    <section className="section-y">
      <div className="container-page">
        <div className={cn(data.width === "narrow" && "max-w-3xl")}>
          {data.heading && (
            <h2 className="mb-6 font-display text-headline font-extrabold text-primary">
              {data.heading}
            </h2>
          )}
          <div className="space-y-4 text-lg leading-relaxed">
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
        </div>
      </div>
    </section>
  );
}
