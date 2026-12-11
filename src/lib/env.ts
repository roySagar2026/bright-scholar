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
    S3_ENDPOINT: z.url({ protocol: /^https?$/ }).optional(),
    S3_ACCESS_KEY_ID: z.string().min(1).optional(),
    S3_SECRET_ACCESS_KEY: z.string().min(1).optional(),
    S3_FORCE_PATH_STYLE: z.stringbool().default(false),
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
  });

const parsed = serverSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid server environment variables:", z.prettifyError(parsed.error));
  throw new Error("Invalid server environment variables");
}

export const env = parsed.data;
