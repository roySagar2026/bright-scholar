import { getDb, getPool } from "../src/db";
import { media } from "../src/db/schema";
import { thumbKeyFor } from "../src/lib/media/urls";
import { S3StorageDriver } from "../src/lib/storage/s3";

async function main() {
  const bucket = process.env.S3_BUCKET;
  if (!bucket) throw new Error("S3_BUCKET is not set in .env.local");

  console.log("Storage driver in .env.local:", process.env.STORAGE_DRIVER);
  console.log("Endpoint:", process.env.S3_ENDPOINT, "| Bucket:", bucket);

  const driver = new S3StorageDriver({
    bucket,
    region: process.env.S3_REGION ?? "us-east-1",
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    createBucketIfMissing: true,
  });

  console.log("\n1) Round trip test (write, read, delete a tiny file)");
  try {
    await driver.put("media/diagnostic/test.webp", Buffer.from("hello"), "image/webp");
    const back = await driver.get("media/diagnostic/test.webp");
    console.log(
      back?.body.toString() === "hello"
        ? "   OK: storage works"
        : "   FAILED: wrote the file but could not read it back",
    );
    await driver.delete("media/diagnostic/test.webp");
  } catch (error) {
    console.error("   ERROR:", error);
  }

  console.log("\n2) Do the uploaded images exist in storage?");
  const rows = await getDb().select().from(media);
  if (rows.length === 0) console.log("   No rows in the media table.");
  for (const row of rows) {
    const full = await driver.get(row.storageKey).catch(() => null);
    const thumb = await driver.get(thumbKeyFor(row.storageKey)).catch(() => null);
    console.log(`   ${row.storageKey}`);
    console.log(
      `      full: ${full ? `${full.body.length} bytes` : "MISSING"} | thumb: ${thumb ? `${thumb.body.length} bytes` : "MISSING"}`,
    );
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => getPool().end());
