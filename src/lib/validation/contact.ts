import { z } from "zod";
import { isValidIndianMobile } from "@/lib/forms/phone";

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(80, "Keep this under 80 characters"),
  phone: z
    .string()
    .trim()
    .min(1, "Enter your mobile number")
    .refine(isValidIndianMobile, "Enter a valid 10-digit mobile number"),
  email: z
    .string()
    .trim()
    .max(120, "Keep this under 120 characters")
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Enter a valid email address",
    ),
  message: z
    .string()
    .trim()
    .min(10, "Please write a few words (at least 10 characters)")
    .max(1000, "Keep your message under 1000 characters"),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

export const contactSubmissionSchema = contactFormSchema.extend({
  website: z.string().max(200),
  startedAt: z.number(),
  turnstileToken: z.string().max(2048),
});
