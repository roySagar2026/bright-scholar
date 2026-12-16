import { z } from "zod";

export const albumSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Enter the album title")
    .max(80, "Title must be 80 characters or fewer"),
  description: z.string().trim().max(400, "Description must be 400 characters or fewer"),
  coverId: z.union([z.uuid(), z.literal("")]),
  isVisible: z.boolean(),
  photos: z.array(z.uuid()).max(60, "An album can have at most 60 photos"),
});

export type AlbumInput = z.infer<typeof albumSchema>;
