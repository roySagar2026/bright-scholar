import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion/reveal";
import type { FeatureStripData } from "@/lib/blocks/registry";
import { cn } from "@/lib/utils";
import { getIcon } from "./icon-map";

interface FeatureStripProps {
  data: FeatureStripData;
  overlap: boolean;
}

export function FeatureStripBlock({ data, overlap }: FeatureStripProps) {
  return (
    <section
      aria-label="Why families choose us"
      className={cn("relative z-10 pb-6", overlap ? "-mt-14 lg:-mt-16" : "pt-10")}
    >
      <div className="container-page">
        <Reveal>
          <ul className="grid grid-cols-2 gap-y-8 rounded-3xl bg-card p-6 shadow-lift sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:p-8">
            {data.items.map((item, index) => (
              <li key={index} className="flex flex-col items-center gap-2 px-3 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
                  <Icon icon={getIcon(item.icon)} size="lg" />
                </span>
                <p className="font-display font-bold">{item.title}</p>
                {item.text && <p className="text-sm text-muted-foreground">{item.text}</p>}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
