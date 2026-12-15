import { z } from "zod";
import { linesFromText } from "@/lib/classes/lines";
import { FEE_CATEGORIES, FEE_FREQUENCIES } from "@/lib/fees";

const listItem = (max: number) =>
  z.object({
    value: z
      .string()
      .trim()
      .min(1, "Enter text or remove this row")
      .max(max, `Keep this under ${max} characters`),
  });

export const classDetailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter the class name")
    .max(60, "Name must be 60 characters or fewer"),
  ageLabel: z
    .string()
    .trim()
    .min(1, "Enter the age, for example 3+ years")
    .max(30, "Age must be 30 characters or fewer"),
  shortDescription: z
    .string()
    .trim()
    .min(1, "Enter a short description")
    .max(200, "Short description must be 200 characters or fewer"),
  overview: z.string().trim().max(1500, "Overview must be 1500 characters or fewer"),
  outcomes: z.array(listItem(140)).max(8, "At most 8 outcomes"),
  curricular: z.array(listItem(80)).max(10, "At most 10 activities"),
  isVisible: z.boolean(),
});
export type ClassDetailsInput = z.infer<typeof classDetailsSchema>;

export const feeItemsSchema = z.object({
  items: z
    .array(
      z.object({
        category: z.enum(FEE_CATEGORIES),
        label: z
          .string()
          .trim()
          .min(1, "Enter the fee name")
          .max(80, "Name must be 80 characters or fewer"),
        amountInr: z
          .number({ error: "Enter the amount in rupees" })
          .int("Use whole rupees")
          .min(0, "Amount cannot be negative")
          .max(10_000_000, "Amount is too large"),
        frequency: z.enum(FEE_FREQUENCIES),
        isOptional: z.boolean(),
        note: z.string().trim().max(120, "Note must be 120 characters or fewer"),
      }),
    )
    .max(20, "At most 20 fee items"),
});
export type FeeItemsInput = z.infer<typeof feeItemsSchema>;

export const syllabusSchema = z.object({
  subjects: z
    .array(
      z.object({
        subject: z
          .string()
          .trim()
          .min(1, "Enter the subject")
          .max(60, "Subject must be 60 characters or fewer"),
        summary: z.string().trim().max(200, "Summary must be 200 characters or fewer"),
        topics: z
          .string()
          .max(3000, "Topics are too long")
          .refine((text) => {
            const lines = linesFromText(text);
            return lines.length <= 30 && lines.every((line) => line.length <= 100);
          }, "At most 30 topics, each under 100 characters"),
      }),
    )
    .max(15, "At most 15 subjects"),
});
export type SyllabusInput = z.infer<typeof syllabusSchema>;
