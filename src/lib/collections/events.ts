import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { events } from "@/db/schema";
import { isUpcoming } from "@/lib/events/helpers";
import type { EventKindValue } from "@/lib/events/kinds";

export const getUpcomingEvents = cache(async (kind: "all" | EventKindValue, limit: number) => {
  try {
    const rows = await getDb()
      .select()
      .from(events)
      .where(
        kind === "all"
          ? eq(events.isVisible, true)
          : and(eq(events.isVisible, true), eq(events.kind, kind)),
      )
      .orderBy(asc(events.startsAt))
      .limit(200);
    return rows.filter((row) => isUpcoming(row)).slice(0, limit);
  } catch (error) {
    console.error("Failed to load events", error);
    return [];
  }
});
