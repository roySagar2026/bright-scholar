import { z } from "zod";

export const altTextSchema = z
  .string()
  .trim()
  .min(3, "Describe the image (at least 3 characters)")
  .max(200, "Keep the description under 200 characters");

export const mediaIdSchema = z.uuid();
