import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { InvalidImageError, processImage } from "./process-image";

const solid = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: "#0f2f66" } });

describe("processImage", () => {
  it("downsizes large images and outputs WebP plus a thumbnail", async () => {
    const result = await processImage(await solid(3200, 2000).png().toBuffer());

    expect((await sharp(result.full).metadata()).format).toBe("webp");
    expect(result.width).toBe(2400);
    expect(result.height).toBe(1500);
    expect((await sharp(result.thumb).metadata()).width).toBe(480);
  });

  it("does not enlarge small images", async () => {
    const result = await processImage(await solid(800, 600).jpeg().toBuffer());
    expect(result.width).toBe(800);
    expect(result.height).toBe(600);
  });

  it("rejects files that are not images", async () => {
    await expect(processImage(Buffer.from("<script>alert(1)</script>"))).rejects.toBeInstanceOf(
      InvalidImageError,
    );
  });

  it("rejects unsupported image formats", async () => {
    const gif = await solid(50, 50).gif().toBuffer();
    await expect(processImage(gif)).rejects.toBeInstanceOf(InvalidImageError);
  });
});
