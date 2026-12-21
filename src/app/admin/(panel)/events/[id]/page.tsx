import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { events } from "@/db/schema";
import { requireUser } from "@/lib/auth/guards";
import { toIstDateValue, toIstInputValue } from "@/lib/format";
import { mediaIdSchema } from "@/lib/validation/media";
import { EventEditor } from "./event-editor";

export const metadata = { title: "Edit date" };

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const parsedId = mediaIdSchema.safeParse((await params).id);
  if (!parsedId.success) notFound();

  const [event] = await getDb().select().from(events).where(eq(events.id, parsedId.data)).limit(1);
  if (!event) notFound();

  const format = (date: Date | null) =>
    date ? (event.isAllDay ? toIstDateValue(date) : toIstInputValue(date)) : "";

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/admin/events"
          className="inline-flex min-h-11 items-center text-sm text-primary underline"
        >
          &larr; All dates
        </Link>
        <h1 className="font-display text-headline font-bold">{event.title}</h1>
      </header>

      <EventEditor
        eventId={event.id}
        defaults={{
          title: event.title,
          kind: event.kind,
          description: event.description ?? "",
          allDay: event.isAllDay,
          startsAt: format(event.startsAt),
          endsAt: format(event.endsAt),
          venue: event.venue ?? "",
          linkHref: event.linkHref ?? "",
          isCancelled: event.isCancelled,
          isVisible: event.isVisible,
        }}
      />
    </div>
  );
}
