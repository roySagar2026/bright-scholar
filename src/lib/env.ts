import "server-only";
import { z } from "zod";

const serverSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    APP_ENV: z.enum(["local", "preview", "staging", "production"]).default("local"),

    STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
    LOCAL_UPLOAD_DIR: z.string().min(1).default(".uploads"),
    S3_BUCKET: z.string().min(1).optional(),
    S3_REGION: z.string().min(1).default("ap-south-1"),
    S3_ENDPOINT: z.preprocess((val) => (val === "" ? undefined : val), z.url().optional()),
    S3_ACCESS_KEY_ID: z.string().min(1).optional(),
    S3_SECRET_ACCESS_KEY: z.string().min(1).optional(),
    S3_FORCE_PATH_STYLE: z.stringbool().default(false),

    TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
    SMTP_HOST: z.string().min(1).optional(),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
    SMTP_USER: z.string().min(1).optional(),
    SMTP_PASSWORD: z.string().min(1).optional(),
    SMTP_FROM: z.string().min(3).default("AGM INTL SCHOOL <no-reply@brightscholar.example>"),
    ADMISSIONS_NOTIFY_EMAIL: z.email().optional(),
    IP_HASH_SALT: z.string().min(8).default("local-dev-salt-change-me"),
  })
  .superRefine((value, ctx) => {
    if (value.STORAGE_DRIVER === "local" && value.APP_ENV !== "local") {
      ctx.addIssue({
        code: "custom",
        path: ["STORAGE_DRIVER"],
        message:
          "Local disk storage is only allowed when APP_ENV=local (hosts have no persistent disk). Use STORAGE_DRIVER=s3.",
      });
    }
    if (value.STORAGE_DRIVER === "s3" && !value.S3_BUCKET) {
      ctx.addIssue({
        code: "custom",
        path: ["S3_BUCKET"],
        message: "S3_BUCKET is required when STORAGE_DRIVER=s3.",
      });
    }
    if (value.APP_ENV !== "local") {
      if (!value.TURNSTILE_SECRET_KEY) {
        ctx.addIssue({
          code: "custom",
          path: ["TURNSTILE_SECRET_KEY"],
          message:
            "TURNSTILE_SECRET_KEY is required outside local development (public forms must be protected).",
        });
      }
      if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
        ctx.addIssue({
          code: "custom",
          path: ["NEXT_PUBLIC_TURNSTILE_SITE_KEY"],
          message: "NEXT_PUBLIC_TURNSTILE_SITE_KEY is required outside local development.",
        });
      }
    }
  });

const parsed = serverSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid server environment variables:", z.prettifyError(parsed.error));
  throw new Error("Invalid server environment variables");
}

export const env = parsed.data;
