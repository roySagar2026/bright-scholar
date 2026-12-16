import Link from "next/link";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import type { FacilitiesGridData } from "@/lib/blocks/registry";
import { getVisibleFacilities } from "@/lib/collections/queries";
import { CtaLink } from "./cta-link";
import { getIcon } from "./icon-map";
import { SectionHeading } from "./section-heading";

export async function FacilitiesBlock({ data }: { data: FacilitiesGridData }) {
  const facilities = await getVisibleFacilities();
  if (facilities.length === 0) return null;

  return (
    <section className="section-y">
      <div className="container-page">
        <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

        <ul className="flex flex-wrap justify-center gap-4">
          {facilities.map((facility, index) => (
            <li
              key={facility.id}
              className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(25%-0.75rem)]"
            >
              <Reveal delay={(index % 4) * 0.06} className="h-full">
                <Link
                  href={`/facilities#${facility.slug}`}
                  className="group block h-full rounded-2xl border border-t-4 border-t-gold bg-card p-5 text-center shadow-soft hover:shadow-lift motion-safe:transition motion-safe:hover:-translate-y-1"
                >
                  <span className="mx-auto grid size-14 place-items-center rounded-full bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground motion-safe:transition-colors">
                    <Icon icon={getIcon(facility.iconName)} size="lg" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold">{facility.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{facility.summary}</p>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>

        <div className="mt-10 text-center">
          <CtaLink href={data.ctaHref} label={data.ctaLabel} variant="primary" />
        </div>
      </div>
    </section>
  );
}
