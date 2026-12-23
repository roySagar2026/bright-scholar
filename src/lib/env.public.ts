import { z } from "zod";

const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.preprocess(
    (val) => (val === "" ? undefined : val),
    z.url().default("http://localhost:3000"),
  ),
  NEXT_PUBLIC_SITE_NAME: z.string().min(1).default("AGM INTL SCHOOL"),
  NEXT_PUBLIC_MEDIA_BASE_URL: z.preprocess(
    (val) => (val === "" ? undefined : val),
    z.url().optional(),
  ),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1).optional(),
});

const parsed = publicSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME,
  NEXT_PUBLIC_MEDIA_BASE_URL: process.env.NEXT_PUBLIC_MEDIA_BASE_URL,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
});

if (!parsed.success) {
  console.error("Invalid public environment variables:", z.prettifyError(parsed.error));
  throw new Error("Invalid public environment variables");
}

export const publicEnv = parsed.data;
