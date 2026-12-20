import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { pages, redirects } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { RedirectsManager } from "./redirects-manager";

export const metadata = { title: "Redirects" };

export default async function RedirectsPage() {
  await requireUser();
  const db = getDb();

  const [rows, pageRows] = await Promise.all([
    db.select().from(redirects).orderBy(desc(redirects.createdAt)),
    db
      .select({ slug: pages.slug })
      .from(pages)
      .where(eq(pages.status, "published"))
      .orderBy(asc(pages.slug)),
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Redirects</h1>
        <p className="text-muted-foreground">
          Send visitors from an old address to a new one, so old links, bookmarks and Google results
          keep working.
        </p>
      </header>
      <RedirectsManager
        rows={rows.map((row) => ({
          id: row.id,
          fromPath: row.fromPath,
          toPath: row.toPath,
          statusCode: row.statusCode,
          isActive: row.isActive,
          createdAt: row.createdAt.toISOString(),
        }))}
        pagePaths={pageRows.map((row) => (row.slug ? `/${row.slug}` : "/"))}
      />
    </div>
  );
}
