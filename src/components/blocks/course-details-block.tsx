import { Check, Sparkles } from "lucide-react";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import { splitAgeLabel } from "@/lib/blocks/age-label";
import type { CourseDetailsData } from "@/lib/blocks/registry";
import { toParagraphs } from "@/lib/blocks/simple-text";
import { getVisibleClasses } from "@/lib/collections/queries";
import { SectionHeading } from "./section-heading";

export async function CourseDetailsBlock({ data }: { data: CourseDetailsData }) {
  const classes = await getVisibleClasses();
  if (classes.length === 0) return null;

  return (
    <section className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        <nav aria-label="Jump to a class" className="mb-12 flex flex-wrap justify-center gap-2">
          {classes.map((item) => (
            <a
              key={item.id}
              href={`#${item.slug}`}
              className="inline-flex min-h-11 items-center rounded-full bg-secondary px-5 font-semibold text-primary hover:bg-primary hover:text-primary-foreground motion-safe:transition-colors"
            >
              {item.name}
            </a>
          ))}
        </nav>

        <div className="space-y-8">
          {classes.map((item) => {
            const age = splitAgeLabel(item.ageLabel);
            return (
              <Reveal key={item.id}>
                <article
                  id={item.slug}
                  className="scroll-mt-28 overflow-hidden rounded-3xl border bg-card shadow-soft"
                >
                  <div className="grid lg:grid-cols-[18rem_1fr]">
                    <header className="flex flex-col justify-center gap-2 bg-primary p-6 text-primary-foreground lg:p-8">
                      <p className="font-display text-5xl font-extrabold text-gold">
                        {age.big}
                        {age.rest && (
                          <span className="ml-1 text-base font-semibold text-primary-foreground">
                            {age.rest}
                          </span>
                        )}
                      </p>
                      <h3 className="font-display text-2xl font-bold">{item.name}</h3>
                      <p className="text-sm text-primary-foreground/85">{item.shortDescription}</p>
                    </header>

                    <div className="space-y-6 p-6 lg:p-8">
                      {item.overview &&
                        toParagraphs(item.overview).map((text, index) => (
                          <p key={index} className="text-lg leading-relaxed whitespace-pre-line">
                            {text}
                          </p>
                        ))}

                      <div className="grid gap-6 md:grid-cols-2">
                        {item.outcomes.length > 0 && (
                          <section aria-label={`${item.name} learning outcomes`}>
                            <h4 className="mb-3 font-display text-lg font-bold text-primary">
                              Learning outcomes
                            </h4>
                            <ul className="space-y-2">
                              {item.outcomes.map((outcome, index) => (
                                <li key={index} className="flex items-start gap-2.5">
                                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-teal text-teal-foreground">
                                    <Check aria-hidden="true" size={12} strokeWidth={3} />
                                  </span>
                                  {outcome}
                                </li>
                              ))}
                            </ul>
                          </section>
                        )}
                        {item.curricular.length > 0 && (
                          <section aria-label={`${item.name} co-curricular activities`}>
                            <h4 className="mb-3 font-display text-lg font-bold text-primary">
                              Co-curricular activities
                            </h4>
                            <ul className="space-y-2">
                              {item.curricular.map((activity, index) => (
                                <li key={index} className="flex items-start gap-2.5">
                                  <Icon icon={Sparkles} size="sm" className="mt-1 text-gold" />
                                  {activity}
                                </li>
                              ))}
                            </ul>
                          </section>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
