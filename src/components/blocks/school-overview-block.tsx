import { Eye, Target } from "lucide-react";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import type { SchoolOverviewData } from "@/lib/blocks/registry";
import { toParagraphs } from "@/lib/blocks/simple-text";

export function SchoolOverviewBlock({ data }: { data: SchoolOverviewData }) {
  const cards = [
    { title: "Our Mission", text: data.mission, icon: Target },
    { title: "Our Vision", text: data.vision, icon: Eye },
  ].filter((card) => card.text);

  return (
    <section className="bg-muted/60 section-y">
      <div className="container-page space-y-12">
        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <Reveal className="space-y-5">
            {data.eyebrow && (
              <p className="flex items-center gap-3 text-sm font-semibold tracking-wide text-teal uppercase">
                <span aria-hidden="true" className="h-0.5 w-8 bg-teal" />
                {data.eyebrow}
              </p>
            )}
            <h2 className="font-display text-headline font-extrabold text-primary">
              {data.heading}
            </h2>
            {toParagraphs(data.body).map((text, index) => (
              <p key={index} className="text-lg leading-relaxed whitespace-pre-line">
                {text}
              </p>
            ))}
          </Reveal>

          {cards.length > 0 && (
            <div className="space-y-4">
              {cards.map((card, index) => (
                <Reveal key={card.title} delay={0.08 * (index + 1)}>
                  <article className="flex gap-4 rounded-2xl border bg-card p-5 shadow-soft">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                      <Icon icon={card.icon} size="lg" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold">{card.title}</h3>
                      <p className="mt-1 text-muted-foreground">{card.text}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>

        {data.stats.length > 0 && (
          <Reveal>
            <ul className="grid gap-6 rounded-3xl border bg-card p-6 text-center shadow-soft sm:grid-cols-3 sm:p-8 sm:[&>li+li]:border-l">
              {data.stats.map((stat, index) => (
                <li key={index}>
                  <p className="font-display text-5xl font-extrabold text-primary">{stat.value}</p>
                  <span
                    aria-hidden="true"
                    className="mx-auto my-2 block h-1 w-10 rounded-full bg-gold"
                  />
                  <p className="font-medium text-muted-foreground">{stat.label}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
