import { z } from "zod";
import { ICON_NAMES } from "@/lib/blocks/icon-names";

export const facilitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter the facility name")
    .max(60, "Name must be 60 characters or fewer"),
  summary: z
    .string()
    .trim()
    .min(1, "Enter a one-line summary")
    .max(140, "Summary must be 140 characters or fewer"),
  description: z.string().trim().max(1500, "Description must be 1500 characters or fewer"),
  iconName: z.enum(ICON_NAMES),
  imageId: z.union([z.uuid(), z.literal("")]),
  isVisible: z.boolean(),
});

export type FacilityInput = z.infer<typeof facilitySchema>;
