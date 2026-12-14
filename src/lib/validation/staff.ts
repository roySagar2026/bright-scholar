import { z } from "zod";

export const staffSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter the person's name")
    .max(80, "Name must be 80 characters or fewer"),
  roleTitle: z
    .string()
    .trim()
    .min(2, "Enter their role")
    .max(80, "Role must be 80 characters or fewer"),
  bio: z.string().trim().max(600, "Bio must be 600 characters or fewer"),
  photoId: z.union([z.uuid(), z.literal("")]),
  group: z.enum(["leadership", "teaching", "support"]),
  isVisible: z.boolean(),
});

export type StaffInput = z.infer<typeof staffSchema>;
