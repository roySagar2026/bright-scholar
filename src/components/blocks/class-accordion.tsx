import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import { splitAgeLabel } from "@/lib/blocks/age-label";
import { cn } from "@/lib/utils";

const CHIPS = [
  "bg-primary text-primary-foreground",
  "bg-gold text-gold-foreground",
  "bg-teal text-teal-foreground",
] as const;

interface ClassAccordionItemProps {
  group: string;
  id: string;
  name: string;
  ageLabel: string;
  index: number;
  meta?: string;
  children: ReactNode;
}

export function ClassAccordionItem({
  group,
  id,
  name,
  ageLabel,
  index,
  meta,
  children,
}: ClassAccordionItemProps) {
  const age = splitAgeLabel(ageLabel);
  const exclusive = { name: group };

  return (
    <details
      id={id}
      {...exclusive}
      className="group scroll-mt-28 overflow-hidden rounded-2xl border bg-card shadow-soft open:shadow-lift"
    >
      <summary className="flex min-h-[4.5rem] cursor-pointer list-none items-center gap-4 p-4 hover:bg-accent/60 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span
          className={cn(
            "inline-flex min-w-20 items-baseline justify-center gap-1 rounded-xl px-3 py-2",
            CHIPS[index % CHIPS.length],
          )}
        >
          <span className="font-display text-2xl font-extrabold">{age.big}</span>
          {age.rest && <span className="text-xs font-semibold">{age.rest}</span>}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold sm:text-xl">{name}</span>
          {meta && <span className="block text-sm text-muted-foreground">{meta}</span>}
        </span>
        <Icon
          icon={ChevronDown}
          size="lg"
          className="text-primary group-open:rotate-180 motion-safe:transition-transform"
        />
      </summary>
      <div className="border-t p-4 sm:p-6">{children}</div>
    </details>
  );
}
