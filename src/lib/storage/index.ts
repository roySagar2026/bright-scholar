import "server-only";
import { env } from "@/lib/env";
import { LocalStorageDriver } from "./local";
import { S3StorageDriver } from "./s3";
import type { StorageDriver } from "./types";

let driver: StorageDriver | undefined;

export function getStorage(): StorageDriver {
  if (driver) return driver;

  if (env.STORAGE_DRIVER === "local") {
    driver = new LocalStorageDriver(env.LOCAL_UPLOAD_DIR);
  } else {
    if (!env.S3_BUCKET) throw new Error("S3_BUCKET is required");
    driver = new S3StorageDriver({
      bucket: env.S3_BUCKET,
      region: env.S3_REGION,
      endpoint: env.S3_ENDPOINT,
      forcePathStyle: env.S3_FORCE_PATH_STYLE,
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      createBucketIfMissing: env.APP_ENV === "local",
    });
  }
  return driver;
}
