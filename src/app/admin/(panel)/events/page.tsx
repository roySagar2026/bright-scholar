import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { isUpcoming } from "@/lib/events/helpers";
import { EventsManager } from "./events-manager";

export const metadata = { title: "Events and dates" };

export default async function EventsAdminPage() {
  await requireUser();
  const rows = await getDb().select().from(events).orderBy(asc(events.startsAt));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-headline font-bold">Events and dates</h1>
        <p className="text-muted-foreground">
          Admission windows, open days and parent meetings. Show them on any page with the
          &quot;Admission dates and events&quot; section. Dates that have passed disappear from the
          website automatically.
        </p>
      </header>
      <EventsManager
        rows={rows.map((row) => ({
          id: row.id,
          title: row.title,
          kind: row.kind,
          startsAt: row.startsAt.toISOString(),
          endsAt: row.endsAt?.toISOString() ?? null,
          isAllDay: row.isAllDay,
          isCancelled: row.isCancelled,
          isVisible: row.isVisible,
          upcoming: isUpcoming(row),
        }))}
      />
    </div>
  );
}
