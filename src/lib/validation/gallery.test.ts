import { describe, expect, it } from "vitest";
import { type AlbumInput, albumSchema } from "./gallery";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const valid: AlbumInput = {
  title: "Annual Day 2026",
  description: "",
  coverId: "",
  isVisible: true,
  photos: [id(1), id(2)],
};

describe("albumSchema", () => {
  it("accepts a valid album, with or without a cover", () => {
    expect(albumSchema.safeParse(valid).success).toBe(true);
    expect(albumSchema.safeParse({ ...valid, coverId: id(1) }).success).toBe(true);
  });

  it("requires a title", () => {
    expect(albumSchema.safeParse({ ...valid, title: " " }).success).toBe(false);
  });

  it("allows an empty album but caps it at 60 photos", () => {
    expect(albumSchema.safeParse({ ...valid, photos: [] }).success).toBe(true);
    const sixtyOne = Array.from({ length: 61 }, (_, i) => id(i + 1));
    expect(albumSchema.safeParse({ ...valid, photos: sixtyOne }).success).toBe(false);
  });

  it("rejects photo and cover ids that are not UUIDs", () => {
    expect(albumSchema.safeParse({ ...valid, photos: ["abc"] }).success).toBe(false);
    expect(albumSchema.safeParse({ ...valid, coverId: "abc" }).success).toBe(false);
  });
});
