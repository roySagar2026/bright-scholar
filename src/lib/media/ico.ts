import { InvalidImageError } from "./process-image";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const DIB_HEADER_SIZES = new Set([40, 108, 124]);
const HEADER_BYTES = 6;
const ENTRY_BYTES = 16;

export interface IcoInfo {
  width: number;
  height: number;
  images: number;
}

const damaged = () =>
  new InvalidImageError("This .ico file looks damaged. Please export it again.");

export function detectIco(buffer: Buffer): IcoInfo | null {
  if (buffer.length < HEADER_BYTES || buffer.readUInt16LE(0) !== 0 || buffer.readUInt16LE(2) !== 1)
    return null;

  const count = buffer.readUInt16LE(4);
  const directoryEnd = HEADER_BYTES + count * ENTRY_BYTES;
  if (count < 1 || count > 64 || buffer.length < directoryEnd) throw damaged();

  let width = 0;
  let height = 0;
  for (let i = 0; i < count; i++) {
    const at = HEADER_BYTES + i * ENTRY_BYTES;
    const w = buffer.readUInt8(at) || 256;
    const h = buffer.readUInt8(at + 1) || 256;
    const size = buffer.readUInt32LE(at + 8);
    const offset = buffer.readUInt32LE(at + 12);

    if (size < 8 || offset < directoryEnd || offset + size > buffer.length) throw damaged();

    const isPng = PNG_SIGNATURE.every((byte, k) => buffer.readUInt8(offset + k) === byte);
    const isBitmap = size >= 40 && DIB_HEADER_SIZES.has(buffer.readUInt32LE(offset));
    if (!isPng && !isBitmap) throw damaged();

    if (w * h > width * height) {
      width = w;
      height = h;
    }
  }

  return { width, height, images: count };
}
