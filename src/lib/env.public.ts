import { z } from "zod";

const publicSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url({ protocol: /^https?$/ }).default("http://localhost:3000"),
  NEXT_PUBLIC_SITE_NAME: z.string().min(1).default("Bright Scholar"),
});

// Each variable must be referenced literally so Next.js can inline it at build time.
const parsed = publicSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME,
});

if (!parsed.success) {
  console.error("Invalid public environment variables:", z.prettifyError(parsed.error));
  throw new Error("Invalid public environment variables");
}

export const publicEnv = parsed.data;
