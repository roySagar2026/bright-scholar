import { QuickContactFromSettings } from "@/components/quick-contact/quick-contact-from-settings";
import type { QuickContactRowData } from "@/lib/blocks/registry";

export function QuickContactRowBlock({ data }: { data: QuickContactRowData }) {
  return (
    <section className="bg-secondary/60 section-y">
      <div className="container-page space-y-4">
        <h2 className="font-display text-headline font-extrabold text-primary">{data.heading}</h2>
        {data.intro && <p className="max-w-2xl text-lg text-muted-foreground">{data.intro}</p>}
        <QuickContactFromSettings variant="inline" />
      </div>
    </section>
  );
}
