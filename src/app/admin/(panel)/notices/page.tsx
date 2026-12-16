import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { notices } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { NoticesManager } from "./notices-manager";

export const metadata = { title: "Notices" };

function getCurrentTimestamp(): number {
  return Date.now();
}

export default async function NoticesAdminPage() {
  await requireUser();
  const rows = await getDb().select().from(notices).orderBy(desc(notices.createdAt));
  const now = getCurrentTimestamp();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Notices and news</h1>
        <p className="text-muted-foreground">
          Published notices appear on the Notices page, pinned ones first. Drafts and scheduled
          notices stay private.
        </p>
      </header>
      <NoticesManager
        rows={rows.map((row) => ({
          id: row.id,
          title: row.title,
          isPinned: row.isPinned,
          state:
            row.status === "draft"
              ? "draft"
              : row.publishedAt && row.publishedAt.getTime() > now
                ? "scheduled"
                : "published",
          date: (row.publishedAt ?? row.createdAt).toISOString(),
        }))}
      />
    </div>
  );
}
