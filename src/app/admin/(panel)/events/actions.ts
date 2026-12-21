"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { events } from "@/db/schema";
import { writeAudit } from "@/lib/audit";
import { requireUser } from "@/lib/auth/guards";
import { parseEventDate } from "@/lib/events/helpers";
import { mediaIdSchema } from "@/lib/validation/media";
import { eventSchema } from "@/lib/validation/events";

export type EventResult = { ok: true; id?: string } | { ok: false; error: string };

const refresh = () => {
  revalidatePath("/admin/events");
  revalidatePath("/", "layout");
};

export async function createEventAction(): Promise<EventResult> {
  const user = await requireUser();

  const [row] = await getDb()
    .insert(events)
    .values({
      title: "New event",
      kind: "event",
      startsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      isVisible: false,
    })
    .returning({ id: events.id });

  await writeAudit({
    userId: user.id,
    action: "event_create",
    entity: "event",
    entityId: row?.id,
    summary: "Added an event (hidden until published)",
  });
  refresh();
  return { ok: true, id: row?.id };
}

export async function saveEventAction(id: string, input: unknown): Promise<EventResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  const parsed = eventSchema.safeParse(input);
  if (!parsedId.success) return { ok: false, error: "Event not found." };
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const v = parsed.data;
  const [row] = await getDb()
    .update(events)
    .set({
      title: v.title,
      kind: v.kind,
      description: v.description || null,
      startsAt: parseEventDate(v.startsAt, v.allDay),
      endsAt: v.endsAt ? parseEventDate(v.endsAt, v.allDay) : null,
      isAllDay: v.allDay,
      venue: v.venue || null,
      linkHref: v.linkHref || null,
      isCancelled: v.isCancelled,
      isVisible: v.isVisible,
    })
    .where(eq(events.id, parsedId.data))
    .returning({ id: events.id });
  if (!row) return { ok: false, error: "Event not found." };

  await writeAudit({
    userId: user.id,
    action: "event_update",
    entity: "event",
    entityId: row.id,
    summary: `Saved event "${v.title}"`,
  });
  refresh();
  return { ok: true };
}

export async function deleteEventAction(id: string): Promise<EventResult> {
  const user = await requireUser();
  const parsedId = mediaIdSchema.safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Event not found." };

  const [row] = await getDb()
    .delete(events)
    .where(eq(events.id, parsedId.data))
    .returning({ title: events.title });
  if (!row) return { ok: false, error: "Event not found." };

  await writeAudit({
    userId: user.id,
    action: "event_delete",
    entity: "event",
    entityId: parsedId.data,
    summary: `Deleted event "${row.title}"`,
  });
  refresh();
  return { ok: true };
}
