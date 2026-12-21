export const EVENT_KINDS = ["admission", "open_day", "event"] as const;

export type EventKindValue = (typeof EVENT_KINDS)[number];

export const EVENT_KIND_LABELS: Record<EventKindValue, string> = {
  admission: "Admission",
  open_day: "Open day",
  event: "Event",
};
