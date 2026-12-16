import { z } from "zod";

export const faqSchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, "Enter the question")
    .max(200, "Question must be 200 characters or fewer"),
  answer: z
    .string()
    .trim()
    .min(1, "Write the answer")
    .max(2000, "Answer must be 2000 characters or fewer"),
  category: z.string().trim().max(30, "Category must be 30 characters or fewer"),
  isVisible: z.boolean(),
});

export type FaqInput = z.infer<typeof faqSchema>;
