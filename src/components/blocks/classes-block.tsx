import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import { splitAgeLabel } from "@/lib/blocks/age-label";
import type { ClassesShowcaseData } from "@/lib/blocks/registry";
import { getVisibleClasses } from "@/lib/collections/queries";
import { cn } from "@/lib/utils";
import { CtaLink } from "./cta-link";
import { SectionHeading } from "./section-heading";

const ACCENTS = [
  { top: "border-t-brand", chip: "bg-brand text-brand-foreground" },
  { top: "border-t-gold", chip: "bg-gold text-gold-foreground" },
  { top: "border-t-teal", chip: "bg-teal text-teal-foreground" },
] as const;

export async function ClassesBlock({ data }: { data: ClassesShowcaseData }) {
  const classes = await getVisibleClasses();
  if (classes.length === 0) return null;

  return (
    <section className="bg-muted/60 section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        <ul className="flex flex-wrap justify-center gap-5">
          {classes.map((item, index) => {
            const accent = ACCENTS[index % ACCENTS.length] ?? ACCENTS[0];
            const age = splitAgeLabel(item.ageLabel);
            return (
              <li key={item.id} className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(20%-1rem)]">
                <Reveal delay={(index % 5) * 0.06} className="h-full">
                  <Link
                    href={`/academics/course#${item.slug}`}
                    className={cn(
                      "group block h-full rounded-2xl border border-t-4 bg-card p-5 shadow-soft hover:shadow-lift motion-safe:transition motion-safe:hover:-translate-y-1",
                      accent.top,
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex items-baseline gap-1 rounded-2xl px-4 py-2",
                        accent.chip,
                      )}
                    >
                      <span className="font-display text-4xl font-extrabold">{age.big}</span>
                      {age.rest && <span className="text-sm font-semibold">{age.rest}</span>}
                    </span>
                    <h3 className="mt-4 font-display text-xl font-bold">{item.name}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{item.shortDescription}</p>
                    <span className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">
                      Learn more about our classes
                      <Icon
                        icon={ArrowRight}
                        size="sm"
                        className="group-hover:translate-x-1 motion-safe:transition"
                      />
                    </span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 text-center">
          <CtaLink href={data.ctaHref} label={data.ctaLabel} variant="primary" />
        </div>
      </div>
    </section>
  );
}
