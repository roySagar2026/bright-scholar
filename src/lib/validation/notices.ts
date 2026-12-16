import { z } from "zod";
import { isIstInputValue } from "@/lib/format";

export const noticeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Enter the notice title")
    .max(120, "Title must be 120 characters or fewer"),
  excerpt: z.string().trim().max(200, "Summary must be 200 characters or fewer"),
  body: z
    .string()
    .trim()
    .min(1, "Write the notice text")
    .max(8000, "Text must be 8000 characters or fewer"),
  imageId: z.union([z.uuid(), z.literal("")]),
  isPinned: z.boolean(),
  status: z.enum(["draft", "published"]),
  publishAt: z
    .string()
    .refine((value) => value === "" || isIstInputValue(value), "Enter a valid date and time"),
});

export type NoticeInput = z.infer<typeof noticeSchema>;
