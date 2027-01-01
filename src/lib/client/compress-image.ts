const MAX_EDGE = 2400;
const SKIP_BELOW_BYTES = 800 * 1024;
const TARGET_BYTES = 3.5 * 1024 * 1024;

export async function compressImage(file: File): Promise<File> {
  if (
    /\.ico$/i.test(file.name) ||
    file.type === "image/x-icon" ||
    file.type === "image/vnd.microsoft.icon"
  )
    return file;

  if (!file.type.startsWith("image/")) return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file;
  }

  const longest = Math.max(bitmap.width, bitmap.height);
  if (file.size <= SKIP_BELOW_BYTES && longest <= MAX_EDGE) {
    bitmap.close();
    return file;
  }

  const scale = Math.min(1, MAX_EDGE / longest);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    return file;
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  for (const quality of [0.85, 0.75, 0.6]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality),
    );
    if (blob && blob.size <= TARGET_BYTES) {
      const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
      return new File([blob], `${baseName}.webp`, { type: "image/webp" });
    }
  }
  return file;
}
