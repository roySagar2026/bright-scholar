import { Check } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import type { SyllabusAccordionData } from "@/lib/blocks/registry";
import { getClassesWithSyllabus } from "@/lib/collections/queries";
import { ClassAccordionItem } from "./class-accordion";
import { OpenOnHash } from "./open-on-hash";
import { SectionHeading } from "./section-heading";

export async function SyllabusBlock({ data }: { data: SyllabusAccordionData }) {
  const classes = await getClassesWithSyllabus();
  if (classes.length === 0) return null;

  return (
    <section className="section-y">
      <OpenOnHash />
      <div className="container-page">
        <div className="mx-auto max-w-4xl">
          <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

          <div className="space-y-3">
            {classes.map((item, index) => (
              <Reveal key={item.id} delay={(index % 5) * 0.05}>
                <ClassAccordionItem
                  group="syllabus"
                  id={item.slug}
                  name={item.name}
                  ageLabel={item.ageLabel}
                  index={index}
                  meta={
                    item.subjects.length > 0
                      ? `${item.subjects.length} subjects`
                      : "Syllabus inside"
                  }
                >
                  {item.subjects.length === 0 ? (
                    <p className="text-muted-foreground">
                      The syllabus for this class will be added soon.
                    </p>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {item.subjects.map((subject) => (
                        <section key={subject.id} className="rounded-xl border bg-muted/50 p-4">
                          <h3 className="font-display text-lg font-bold text-primary">
                            {subject.subject}
                          </h3>
                          {subject.summary && (
                            <p className="mt-1 text-sm text-muted-foreground">{subject.summary}</p>
                          )}
                          {subject.topics.length > 0 && (
                            <ul className="mt-3 space-y-1.5 text-sm">
                              {subject.topics.map((topic, topicIndex) => (
                                <li key={topicIndex} className="flex items-start gap-2">
                                  <Check
                                    aria-hidden="true"
                                    size={16}
                                    strokeWidth={2.5}
                                    className="mt-0.5 shrink-0 text-teal"
                                  />
                                  {topic}
                                </li>
                              ))}
                            </ul>
                          )}
                        </section>
                      ))}
                    </div>
                  )}
                </ClassAccordionItem>
              </Reveal>
            ))}
          </div>

          {data.note && <p className="mt-6 text-sm text-muted-foreground">{data.note}</p>}
        </div>
      </div>
    </section>
  );
}
