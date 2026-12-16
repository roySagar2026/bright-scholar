import { ChevronDown } from "lucide-react";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import type { FaqSectionData } from "@/lib/blocks/registry";
import { toParagraphs } from "@/lib/blocks/simple-text";
import { getVisibleFaqs } from "@/lib/collections/faqs";
import { categoryLabel } from "@/lib/faqs/answer";
import { SectionHeading } from "./section-heading";

export async function FaqBlock({ data }: { data: FaqSectionData }) {
  const faqs = await getVisibleFaqs(data.category);
  if (faqs.length === 0) return null;

  const groups = new Map<string, typeof faqs>();
  for (const faq of faqs) groups.set(faq.category, [...(groups.get(faq.category) ?? []), faq]);
  const showTitles = !data.category && groups.size > 1;

  return (
    <section className="section-y">
      <div className="container-page">
        <div className="mx-auto max-w-4xl">
          <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

          <div className="space-y-10">
            {[...groups.entries()].map(([category, items]) => (
              <div key={category} className="space-y-3">
                {showTitles && (
                  <h3 className="font-display text-lg font-extrabold tracking-wide text-teal uppercase">
                    {categoryLabel(category)}
                  </h3>
                )}
                {items.map((faq, index) => (
                  <Reveal key={faq.id} delay={(index % 4) * 0.05}>
                    <details
                      name="faq"
                      className="group overflow-hidden rounded-2xl border bg-card shadow-soft open:shadow-lift"
                    >
                      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 p-4 font-display text-lg font-bold hover:bg-accent/60 sm:px-6 [&::-webkit-details-marker]:hidden">
                        {faq.question}
                        <Icon
                          icon={ChevronDown}
                          size="lg"
                          className="shrink-0 text-primary group-open:rotate-180 motion-safe:transition-transform"
                        />
                      </summary>
                      <div className="space-y-3 border-t p-4 sm:px-6">
                        {toParagraphs(faq.answer).map((text, paragraphIndex) => (
                          <p
                            key={paragraphIndex}
                            className="text-lg leading-relaxed whitespace-pre-line"
                          >
                            {text}
                          </p>
                        ))}
                      </div>
                    </details>
                  </Reveal>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
