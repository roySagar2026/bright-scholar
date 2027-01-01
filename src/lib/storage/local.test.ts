import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LocalStorageDriver } from "./local";

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "bs-storage-"));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe("LocalStorageDriver", () => {
  it("stores, reads and deletes objects", async () => {
    const driver = new LocalStorageDriver(dir);
    await driver.put("media/2026/12/a.webp", Buffer.from("hello"));

    const object = await driver.get("media/2026/12/a.webp");
    expect(object?.body.toString()).toBe("hello");
    expect(object?.contentType).toBe("image/webp");

    await driver.delete("media/2026/12/a.webp");
    expect(await driver.get("media/2026/12/a.webp")).toBeNull();
  });

  it("rejects path traversal", async () => {
    const driver = new LocalStorageDriver(dir);
    await expect(driver.put("../evil.webp", Buffer.from("x"))).rejects.toThrow();
    await expect(driver.get("media/../../etc/passwd")).rejects.toThrow();
  });

  it("serves .ico files with the icon content type", async () => {
    const driver = new LocalStorageDriver(dir);
    await driver.put("media/2026/12/icon.ico", Buffer.from("x"));
    expect((await driver.get("media/2026/12/icon.ico"))?.contentType).toBe("image/x-icon");
  });
});
