import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { classes } from "@/db/schema";
import { AdmissionForm } from "@/components/forms/admission-form";
import { Reveal } from "@/components/motion/reveal";
import type { AdmissionFormBlockData } from "@/lib/blocks/registry";
import { publicEnv } from "@/lib/env.public";
import { getSessionOptions } from "@/lib/forms/dates";
import { SectionHeading } from "./section-heading";

async function getClassOptions() {
  try {
    const rows = await getDb()
      .select({ name: classes.name, ageLabel: classes.ageLabel })
      .from(classes)
      .where(eq(classes.isVisible, true))
      .orderBy(asc(classes.position));
    return rows.map((row) => ({ value: row.name, label: `${row.name} (${row.ageLabel})` }));
  } catch (error) {
    console.error("Failed to load classes for the admission form", error);
    return [];
  }
}

export async function AdmissionFormBlock({ data }: { data: AdmissionFormBlockData }) {
  const classOptions = await getClassOptions();

  return (
    <section className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
          <Reveal>
            <AdmissionForm
              classOptions={classOptions}
              sessionOptions={getSessionOptions()}
              siteKey={publicEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? null}
              successMessage={data.successMessage}
            />
          </Reveal>

          {data.steps.length > 0 && (
            <Reveal delay={0.1} className="lg:sticky lg:top-28">
              <aside className="space-y-5 rounded-3xl bg-primary p-6 text-primary-foreground">
                {data.stepsHeading && (
                  <h3 className="font-display text-xl font-extrabold text-gold">
                    {data.stepsHeading}
                  </h3>
                )}
                <ol className="space-y-5">
                  {data.steps.map((step, index) => (
                    <li key={index} className="flex gap-4">
                      <span
                        aria-hidden="true"
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-gold font-display font-extrabold text-gold-foreground"
                      >
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-semibold">{step.title}</p>
                        {step.text && (
                          <p className="text-sm text-primary-foreground/85">{step.text}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </aside>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
