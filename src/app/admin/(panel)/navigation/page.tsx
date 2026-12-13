import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { navItems, pages } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { rowsToTree } from "@/lib/nav/tree";
import { NavMenuEditor } from "./nav-menu-editor";

export const metadata = { title: "Navigation" };

export default async function NavigationPage() {
  await requireUser();
  const db = getDb();

  const [rows, pageRows] = await Promise.all([
    db.select().from(navItems),
    db.select({ slug: pages.slug, title: pages.title }).from(pages).orderBy(asc(pages.title)),
  ]);

  const suggestions = pageRows.map((page) => ({
    href: page.slug ? `/${page.slug}` : "/",
    title: page.title,
  }));

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-headline font-bold">Navigation</h1>
        <p className="text-muted-foreground">
          Add, reorder or hide the links in the header and footer. Changes go live when you save.
        </p>
      </header>

      <NavMenuEditor
        menu="header"
        title="Header menu"
        description="Shown at the top of every page. Add sub-items to make a dropdown."
        defaults={rowsToTree(rows.filter((row) => row.menu === "header"))}
        suggestions={suggestions}
        allowChildren
      />
      <NavMenuEditor
        menu="footer"
        title="Footer menu"
        description="The Quick links list in the footer."
        defaults={rowsToTree(rows.filter((row) => row.menu === "footer"))}
        suggestions={suggestions}
        allowChildren={false}
      />
    </div>
  );
}
