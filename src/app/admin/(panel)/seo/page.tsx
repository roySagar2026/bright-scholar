import { asc } from "drizzle-orm";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getDb } from "@/db";
import { pages } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { DESCRIPTION_LIMITS, lengthState, TITLE_LIMITS } from "@/lib/seo/lengths";
import { structuredDataWarnings } from "@/lib/jsonld/build";
import { getSchoolFacts } from "@/lib/jsonld/page-graph";

export const metadata = { title: "SEO" };

const STATE_BADGE = {
  empty: { label: "Missing", className: "bg-destructive/10 text-destructive" },
  short: { label: "Short", className: "bg-gold/30 text-foreground" },
  good: { label: "Good", className: "bg-teal/15 text-teal" },
  long: { label: "Too long", className: "bg-destructive/10 text-destructive" },
} as const;

export default async function SeoOverviewPage() {
  await requireUser();
  const rows = await getDb().select().from(pages).orderBy(asc(pages.slug));
  const warnings = structuredDataWarnings(await getSchoolFacts());

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">SEO</h1>
        <p className="text-muted-foreground">
          Titles and descriptions for every page. Open a page to edit its search and social
          settings. Moved a page?{" "}
          <Link href="/admin/redirects" className="text-primary underline">
            Add a redirect
          </Link>
          .
        </p>
      </header>

      <section className="space-y-3 rounded-xl border bg-card p-4 shadow-soft sm:p-6">
        <h2 className="font-display text-xl font-bold">Business details for search engines</h2>
        {warnings.length === 0 ? (
          <p className="text-sm text-teal">Everything search engines look for is filled in.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {warnings.map((warning) => (
              <li key={warning.text} className="flex gap-2">
                <span
                  className={
                    warning.level === "warning"
                      ? "font-semibold text-destructive"
                      : "font-semibold text-muted-foreground"
                  }
                >
                  {warning.level === "warning" ? "Fix:" : "Tip:"}
                </span>
                {warning.text}
              </li>
            ))}
          </ul>
        )}
        <Link
          href="/admin/settings"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline"
        >
          Edit in Site settings
        </Link>
      </section>

      <div className="overflow-x-auto rounded-xl border bg-card shadow-soft">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Page</th>
              <th className="p-3 font-medium">Title</th>
              <th className="p-3 font-medium">Description</th>
              <th className="p-3 font-medium">Search engines</th>
              <th className="p-3 font-medium">Social image</th>
              <th className="p-3 font-medium">
                <span className="sr-only">Edit</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const title = row.seoTitle
                ? STATE_BADGE[lengthState(row.seoTitle.length, TITLE_LIMITS)]
                : null;
              const description =
                STATE_BADGE[lengthState((row.seoDescription ?? "").length, DESCRIPTION_LIMITS)];
              return (
                <tr key={row.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">
                    {row.title}
                    <span className="block text-xs text-muted-foreground">
                      {row.slug ? `/${row.slug}` : "/"}
                    </span>
                  </td>
                  <td className="p-3">
                    {title ? (
                      <Badge className={title.className}>{title.label}</Badge>
                    ) : (
                      <Badge variant="outline">Automatic</Badge>
                    )}
                  </td>
                  <td className="p-3">
                    <Badge className={description.className}>{description.label}</Badge>
                  </td>
                  <td className="p-3">
                    {row.noindex ? (
                      <Badge variant="outline">Hidden (noindex)</Badge>
                    ) : (
                      <Badge variant="secondary">Indexed</Badge>
                    )}
                  </td>
                  <td className="p-3">{row.ogImageId ? "Set" : "Uses Home image"}</td>
                  <td className="p-3">
                    <Link
                      href={`/admin/pages/${row.key}/seo`}
                      className="inline-flex min-h-11 items-center font-semibold text-primary underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
