import { Reveal } from "@/components/motion/reveal";
import type { AnswerSectionData } from "@/lib/blocks/registry";
import { SimpleTextBody } from "./simple-text-body";

export function AnswerSectionBlock({ data }: { data: AnswerSectionData }) {
  const external = /^https:\/\//i.test(data.sourceUrl);

  return (
    <section className="section-y">
      <div className="container-page">
        <Reveal className="max-w-3xl space-y-5">
          <h2 className="font-display text-headline font-extrabold text-primary">
            {data.question}
          </h2>
          <p className="rounded-r-2xl border-l-4 border-l-gold bg-secondary/70 p-5 text-xl leading-relaxed font-medium">
            {data.answer}
          </p>
          {data.details && <SimpleTextBody text={data.details} />}
          {data.sourceLabel && (
            <p className="text-sm text-muted-foreground">
              Source:{" "}
              {data.sourceUrl ? (
                <a
                  href={data.sourceUrl}
                  className="underline"
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {data.sourceLabel}
                </a>
              ) : (
                data.sourceLabel
              )}
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}
