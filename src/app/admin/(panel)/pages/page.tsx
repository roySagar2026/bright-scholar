import { asc } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "@/db";
import { pages } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/auth/guards";

export const metadata = { title: "Pages" };

export default async function PagesList() {
  await requireUser();
  const rows = await getDb().select().from(pages).orderBy(asc(pages.slug));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Pages</h1>
        <p className="text-muted-foreground">
          Each page is built from sections. Edit a draft, preview it, then publish.
        </p>
      </header>

      <div className="overflow-x-auto rounded-xl border bg-background shadow-soft">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Page</th>
              <th className="p-3 font-medium">Address</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium">Last published</th>
              <th className="p-3 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const unpublished =
                JSON.stringify(row.draftBlocks) !== JSON.stringify(row.publishedBlocks);
              const path = row.slug ? `/${row.slug}` : "/";
              return (
                <tr key={row.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">{row.title}</td>
                  <td className="p-3 text-muted-foreground">{path}</td>
                  <td className="space-x-2 p-3">
                    <Badge
                      variant={row.status === "published" ? "secondary" : "outline"}
                      className="capitalize"
                    >
                      {row.status}
                    </Badge>
                    {unpublished && (
                      <Badge className="bg-gold text-gold-foreground">Unpublished changes</Badge>
                    )}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {row.publishedAt
                      ? row.publishedAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
                      : "Never"}
                  </td>
                  <td className="space-x-3 p-3 whitespace-nowrap">
                    <Link
                      href={`/admin/pages/${row.key}`}
                      className="inline-flex min-h-11 items-center font-semibold text-primary underline"
                    >
                      Edit
                    </Link>
                    <a
                      href={path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center underline"
                    >
                      View
                    </a>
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
