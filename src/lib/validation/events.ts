import { z } from "zod";
import { parseEventDate } from "@/lib/events/helpers";
import { EVENT_KINDS } from "@/lib/events/kinds";
import { isIstDateValue, isIstInputValue } from "@/lib/format";

export const eventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "Enter the title")
      .max(100, "Title must be 100 characters or fewer"),
    kind: z.enum(EVENT_KINDS),
    description: z.string().trim().max(500, "Description must be 500 characters or fewer"),
    allDay: z.boolean(),
    /** "YYYY-MM-DD" for all-day events, otherwise "YYYY-MM-DDTHH:mm". India time. */
    startsAt: z.string(),
    endsAt: z.string(),
    venue: z.string().trim().max(100, "Venue must be 100 characters or fewer"),
    linkHref: z
      .string()
      .trim()
      .max(300, "That link is too long")
      .refine(
        (value) =>
          value === "" ||
          (value.startsWith("/") && !value.startsWith("//")) ||
          /^https:\/\//i.test(value),
        "Link must start with / (a page on this site) or https://",
      ),
    isCancelled: z.boolean(),
    isVisible: z.boolean(),
  })
  .superRefine((value, ctx) => {
    const valid = (text: string) => (value.allDay ? isIstDateValue(text) : isIstInputValue(text));

    if (!valid(value.startsAt)) {
      ctx.addIssue({
        code: "custom",
        path: ["startsAt"],
        message: value.allDay ? "Choose the start date" : "Choose the start date and time",
      });
      return;
    }
    if (value.endsAt !== "") {
      if (!valid(value.endsAt)) {
        ctx.addIssue({
          code: "custom",
          path: ["endsAt"],
          message: "Choose a valid end, or leave it empty",
        });
        return;
      }
      if (
        parseEventDate(value.endsAt, value.allDay) < parseEventDate(value.startsAt, value.allDay)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["endsAt"],
          message: "The end can't be before the start",
        });
      }
    }
  });

export type EventInput = z.infer<typeof eventSchema>;
