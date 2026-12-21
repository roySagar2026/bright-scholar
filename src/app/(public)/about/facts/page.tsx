import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { formatDateIst } from "@/lib/format";
import { getFactsPageData } from "@/lib/geo/queries";
import { buildMetadata } from "@/lib/seo/metadata";

// Built on first visit, cached, and refreshed whenever an admin saves settings, classes or dates.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { model } = await getFactsPageData();
  return buildMetadata({
    path: "/about/facts",
    title: `Key Facts about ${model.schoolName}`,
    description: model.summary,
  });
}

export default async function FactsPage() {
  const { model, graph } = await getFactsPageData();

  return (
    <>
      <JsonLd data={graph} />

      <div className="border-b bg-secondary/60">
        <div className="container-page space-y-3 py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="text-sm">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="inline-flex min-h-11 items-center text-primary underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/about"
                  className="inline-flex min-h-11 items-center text-primary underline"
                >
                  About
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="font-display text-headline font-extrabold text-primary">
            Key Facts about {model.schoolName}
          </h1>
          <p className="max-w-3xl text-lg">{model.summary}</p>
        </div>
      </div>

      <div className="container-page space-y-14 section-y">
        <section aria-labelledby="glance">
          <h2 id="glance" className="mb-5 font-display text-2xl font-extrabold text-primary">
            At a glance
          </h2>
          <dl className="grid gap-x-8 gap-y-4 rounded-3xl border bg-card p-6 shadow-soft sm:grid-cols-2">
            {model.glance.map((item) => (
              <div key={item.label}>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {item.label}
                </dt>
                <dd className="mt-0.5 break-words">
                  {item.href ? (
                    <a href={item.href} className="text-primary underline">
                      {item.value}
                    </a>
                  ) : (
                    item.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {model.classes.length > 0 && (
          <section aria-labelledby="classes">
            <h2 id="classes" className="mb-5 font-display text-2xl font-extrabold text-primary">
              Classes and ages
            </h2>
            <ul className="space-y-3">
              {model.classes.map((item) => (
                <li key={item.name} className="rounded-2xl border bg-card p-4">
                  <p className="font-display text-lg font-bold">
                    {item.name} <span className="text-teal">({item.ageLabel})</span>
                  </p>
                  <p className="text-muted-foreground">{item.description}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="statements">
          <h2 id="statements" className="mb-5 font-display text-2xl font-extrabold text-primary">
            Facts and their sources
          </h2>
          <ol className="space-y-4">
            {model.statements.map((statement, index) => (
              <li key={index} className="rounded-2xl border bg-card p-4">
                <p>{statement.text}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Source:{" "}
                  <Link href={statement.sourcePath} className="text-primary underline">
                    {statement.sourceLabel}
                  </Link>
                </p>
              </li>
            ))}
          </ol>
        </section>

        {model.profiles.length > 0 && (
          <section aria-labelledby="profiles">
            <h2 id="profiles" className="mb-5 font-display text-2xl font-extrabold text-primary">
              Official profiles
            </h2>
            <ul className="flex flex-wrap gap-3">
              {model.profiles.map((profile) => (
                <li key={profile.url}>
                  <a
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-full bg-secondary px-5 font-semibold text-primary"
                  >
                    {profile.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="machine" className="text-sm text-muted-foreground">
          <h2 id="machine" className="mb-2 font-display text-lg font-bold text-primary">
            For search engines and AI tools
          </h2>
          <p>
            This page and the files{" "}
            <Link href="/llms.txt" className="text-primary underline">
              llms.txt
            </Link>
            ,{" "}
            <Link href="/llms-full.txt" className="text-primary underline">
              llms-full.txt
            </Link>{" "}
            and{" "}
            <Link href="/sitemap.xml" className="text-primary underline">
              sitemap.xml
            </Link>{" "}
            are generated from the school&apos;s own records. When quoting the school, please link
            to the source page shown with each fact.
          </p>
          {model.lastUpdated && (
            <p className="mt-3">
              Last updated:{" "}
              <time dateTime={model.lastUpdated.toISOString()}>
                {formatDateIst(model.lastUpdated)}
              </time>
            </p>
          )}
        </section>
      </div>
    </>
  );
}
