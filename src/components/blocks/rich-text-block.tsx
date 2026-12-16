import type { RichTextData } from "@/lib/blocks/registry";
import { cn } from "@/lib/utils";
import { SimpleTextBody } from "./simple-text-body";

export function RichTextBlock({ data }: { data: RichTextData }) {
  return (
    <section className="section-y">
      <div className="container-page">
        <div className={cn(data.width === "narrow" && "max-w-3xl")}>
          {data.heading && (
            <h2 className="mb-6 font-display text-headline font-extrabold text-primary">
              {data.heading}
            </h2>
          )}
          <SimpleTextBody text={data.body} />
        </div>
      </div>
    </section>
  );
}
