import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { faqs } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { FaqsManager } from "./faqs-manager";

export const metadata = { title: "FAQs" };

export default async function FaqsAdminPage() {
  await requireUser();
  const rows = await getDb().select().from(faqs).orderBy(asc(faqs.position), asc(faqs.createdAt));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">FAQs</h1>
        <p className="text-muted-foreground">
          Questions parents ask. Show them anywhere with the &quot;FAQ section&quot; block in the
          page builder, all together or one category at a time.
        </p>
      </header>
      <FaqsManager
        items={rows.map((row) => ({
          id: row.id,
          question: row.question,
          answer: row.answer,
          category: row.category,
          isVisible: row.isVisible,
        }))}
      />
    </div>
  );
}
