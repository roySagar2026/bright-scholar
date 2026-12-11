import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_EDGE = 2400;
const THUMB_WIDTH = 480;
const MAX_INPUT_PIXELS = 50_000_000;
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "heif"]);

export class InvalidImageError extends Error {}

export interface ProcessedImage {
  full: Buffer;
  thumb: Buffer;
  width: number;
  height: number;
}

export async function processImage(input: Buffer): Promise<ProcessedImage> {
  let format: string | undefined;
  try {
    format = (await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS }).metadata()).format;
  } catch {
    throw new InvalidImageError("The file is not a valid image.");
  }
  if (!format || !ALLOWED_FORMATS.has(format)) {
    throw new InvalidImageError("Only JPEG, PNG, WebP and AVIF images are allowed.");
  }

  try {
    // rotate() applies the EXIF orientation; output has no metadata (GPS is removed).
    const pipeline = () => sharp(input, { limitInputPixels: MAX_INPUT_PIXELS }).rotate();

    const full = await pipeline()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });

    const thumb = await pipeline()
      .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
      .webp({ quality: 75 })
      .toBuffer();

    return { full: full.data, thumb, width: full.info.width, height: full.info.height };
  } catch {
    throw new InvalidImageError("This image could not be processed. Try exporting it as JPEG.");
  }
}
