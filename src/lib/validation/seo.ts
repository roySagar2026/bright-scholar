import { z } from "zod";

const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

export const pageSeoSchema = z.object({
  seoTitle: z.string().trim().max(70, "Keep the title under 70 characters"),
  seoDescription: z.string().trim().max(200, "Keep the description under 200 characters"),
  canonicalUrl: z
    .string()
    .trim()
    .max(300, "That link is too long")
    .refine(
      (value) =>
        value === "" || (value.startsWith("/") && !value.startsWith("//")) || isHttpsUrl(value),
      "Use a page on this site such as /about, or a full https:// link",
    ),
  ogImageId: z.union([z.uuid(), z.literal("")]),
  noindex: z.boolean(),
});

export type PageSeoInput = z.infer<typeof pageSeoSchema>;
