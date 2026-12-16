import { describe, expect, it } from "vitest";
import { type NoticeInput, noticeSchema } from "./notices";

const valid: NoticeInput = {
  title: "Annual Day Celebration",
  excerpt: "",
  body: "Join us on the day.",
  imageId: "",
  isPinned: false,
  status: "draft",
  publishAt: "",
};

const check = (patch: Partial<NoticeInput>) => noticeSchema.safeParse({ ...valid, ...patch });

describe("noticeSchema", () => {
  it("accepts a valid notice", () => {
    expect(check({}).success).toBe(true);
    expect(check({ status: "published", publishAt: "2026-12-20T09:30" }).success).toBe(true);
  });

  it("requires a title and a body", () => {
    expect(check({ title: "  " }).success).toBe(false);
    expect(check({ body: " " }).success).toBe(false);
  });

  it("rejects a bad date, status or image id", () => {
    expect(check({ publishAt: "tomorrow" }).success).toBe(false);
    expect(check({ status: "archived" as never }).success).toBe(false);
    expect(check({ imageId: "photo.jpg" }).success).toBe(false);
  });
});
