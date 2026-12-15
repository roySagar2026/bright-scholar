import { Reveal } from "@/components/motion/reveal";
import type { FeeStructureData } from "@/lib/blocks/registry";
import { getClassesWithFees } from "@/lib/collections/queries";
import { type FeeLine, formatInr, FREQUENCY_LABELS, headlineFee, summarizeFees } from "@/lib/fees";
import { ClassAccordionItem } from "./class-accordion";
import { OpenOnHash } from "./open-on-hash";
import { SectionHeading } from "./section-heading";

function FeeTable({ title, lines }: { title: string; lines: FeeLine[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-left text-sm">
        <caption className="bg-muted/60 px-4 py-2.5 text-left font-display text-base font-bold">
          {title}
        </caption>
        <thead className="sr-only">
          <tr>
            <th>Fee</th>
            <th>How often</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, index) => (
            <tr key={index} className="border-t">
              <td className="px-4 py-3">
                <span className="font-medium">{line.label}</span>
                {line.note && (
                  <span className="block text-xs text-muted-foreground">{line.note}</span>
                )}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                {FREQUENCY_LABELS[line.frequency]}
              </td>
              <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                {formatInr(line.amountInr)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export async function FeeStructureBlock({ data }: { data: FeeStructureData }) {
  const classes = await getClassesWithFees();
  if (classes.length === 0) return null;

  return (
    <section className="section-y">
      <OpenOnHash />
      <div className="container-page">
        <div className="mx-auto max-w-4xl">
          <SectionHeading eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />

          <div className="space-y-3">
            {classes.map((item, index) => {
              const summary = summarizeFees(item.fees);
              const headline = headlineFee(item.fees);
              const tiles = [
                { label: "At admission", value: summary.oneTime },
                { label: "Every month", value: summary.monthly },
                { label: "Every quarter", value: summary.quarterly },
                { label: "Every year", value: summary.annual },
              ].filter((tile) => tile.value > 0);

              return (
                <Reveal key={item.id} delay={(index % 5) * 0.05}>
                  <ClassAccordionItem
                    group="fees"
                    id={item.slug}
                    name={item.name}
                    ageLabel={item.ageLabel}
                    index={index}
                    meta={
                      headline
                        ? `Tuition ${formatInr(headline.amountInr)} per month`
                        : "Fee details inside"
                    }
                  >
                    {item.fees.length === 0 ? (
                      <p className="text-muted-foreground">
                        Fee details for this class will be added soon.
                      </p>
                    ) : (
                      <div className="space-y-6">
                        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
                          {tiles.map((tile) => (
                            <div key={tile.label} className="rounded-xl bg-secondary/60 p-4">
                              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                                {tile.label}
                              </dt>
                              <dd className="mt-1 font-display text-xl font-extrabold text-primary">
                                {formatInr(tile.value)}
                              </dd>
                            </div>
                          ))}
                        </dl>

                        <FeeTable title="Fees" lines={summary.required} />
                        {summary.optional.length > 0 && (
                          <FeeTable title="Optional services" lines={summary.optional} />
                        )}

                        <p className="rounded-xl bg-gold/20 p-4 text-sm">
                          <span className="font-semibold">
                            Estimated first-year total: {formatInr(summary.firstYear)}.
                          </span>{" "}
                          This adds one-time fees, annual fees, 12 months of monthly fees and 4
                          quarters. Optional services are not included.
                        </p>
                      </div>
                    )}
                  </ClassAccordionItem>
                </Reveal>
              );
            })}
          </div>

          {data.note && <p className="mt-6 text-sm text-muted-foreground">{data.note}</p>}
        </div>
      </div>
    </section>
  );
}
