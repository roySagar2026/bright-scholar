import { z } from "zod";

const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

export const redirectSchema = z.object({
  fromPath: z
    .string()
    .trim()
    .min(1, "Enter the old address")
    .max(200, "That address is too long")
    .refine(
      (value) => value.startsWith("/") && !value.startsWith("//"),
      "Start with /, for example /about-us.html",
    )
    .refine(
      (value) => /^[A-Za-z0-9\-._~/%]+$/.test(value),
      "Use letters, numbers and - . _ / only (no spaces, ? or #)",
    ),
  toPath: z
    .string()
    .trim()
    .min(1, "Enter the new address")
    .max(300, "That address is too long")
    .refine(
      (value) => (value.startsWith("/") && !value.startsWith("//")) || isHttpsUrl(value),
      "Use a page on this site such as /about, or a full https:// link",
    ),
  statusCode: z.enum(["301", "302"]),
});

export type RedirectInput = z.infer<typeof redirectSchema>;
