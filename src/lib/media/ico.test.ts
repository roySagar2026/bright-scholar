import { describe, expect, it } from "vitest";
import { detectIco } from "./ico";
import { InvalidImageError } from "./process-image";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

type Frame = { width: number; height: number; kind: "png" | "bitmap" | "junk" };

function makeIco(frames: Frame[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(frames.length, 4);

  const directory = Buffer.alloc(16 * frames.length);
  const payloads: Buffer[] = [];
  let offset = 6 + 16 * frames.length;

  frames.forEach((frame, i) => {
    let payload: Buffer;
    if (frame.kind === "png") {
      payload = Buffer.concat([PNG_SIGNATURE, Buffer.alloc(24)]);
    } else if (frame.kind === "bitmap") {
      payload = Buffer.alloc(64);
      payload.writeUInt32LE(40, 0);
    } else {
      payload = Buffer.alloc(32, 7);
    }
    const at = i * 16;
    directory.writeUInt8(frame.width === 256 ? 0 : frame.width, at);
    directory.writeUInt8(frame.height === 256 ? 0 : frame.height, at + 1);
    directory.writeUInt16LE(1, at + 4);
    directory.writeUInt16LE(32, at + 6);
    directory.writeUInt32LE(payload.length, at + 8);
    directory.writeUInt32LE(offset, at + 12);
    payloads.push(payload);
    offset += payload.length;
  });

  return Buffer.concat([header, directory, ...payloads]);
}

describe("detectIco", () => {
  it("reads a PNG-based icon", () => {
    expect(detectIco(makeIco([{ width: 32, height: 32, kind: "png" }]))).toEqual({
      width: 32,
      height: 32,
      images: 1,
    });
  });

  it("treats a size byte of 0 as 256 pixels", () => {
    expect(detectIco(makeIco([{ width: 256, height: 256, kind: "png" }]))).toMatchObject({
      width: 256,
      height: 256,
    });
  });

  it("reports the largest of several sizes", () => {
    const ico = makeIco([
      { width: 16, height: 16, kind: "bitmap" },
      { width: 48, height: 48, kind: "png" },
      { width: 32, height: 32, kind: "png" },
    ]);
    expect(detectIco(ico)).toEqual({ width: 48, height: 48, images: 3 });
  });

  it("accepts old bitmap-based icons", () => {
    expect(detectIco(makeIco([{ width: 32, height: 32, kind: "bitmap" }]))).not.toBeNull();
  });

  it("returns null for data that is not an icon at all", () => {
    expect(detectIco(Buffer.alloc(0))).toBeNull();
    expect(detectIco(Buffer.from("plain text"))).toBeNull();
    expect(detectIco(Buffer.concat([PNG_SIGNATURE, Buffer.alloc(32)]))).toBeNull();
    expect(detectIco(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46]))).toBeNull();
  });

  it("returns null for cursor files (type 2)", () => {
    const cursor = makeIco([{ width: 32, height: 32, kind: "png" }]);
    cursor.writeUInt16LE(2, 2);
    expect(detectIco(cursor)).toBeNull();
  });

  it("rejects icons with a broken structure", () => {
    const valid = makeIco([{ width: 32, height: 32, kind: "png" }]);

    expect(() => detectIco(valid.subarray(0, 12))).toThrow(InvalidImageError); // directory cut off

    const zero = Buffer.from(valid);
    zero.writeUInt16LE(0, 4);
    expect(() => detectIco(zero)).toThrow(InvalidImageError); // no sizes at all

    const outside = Buffer.from(valid);
    outside.writeUInt32LE(99_999, 6 + 12);
    expect(() => detectIco(outside)).toThrow(InvalidImageError); // points beyond the file

    expect(() => detectIco(makeIco([{ width: 32, height: 32, kind: "junk" }]))).toThrow(
      InvalidImageError,
    );
  });
});
