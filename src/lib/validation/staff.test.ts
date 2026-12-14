import { describe, expect, it } from "vitest";
import { type StaffInput, staffSchema } from "./staff";

const valid: StaffInput = {
  name: "Demo Name",
  roleTitle: "Principal",
  bio: "",
  photoId: "",
  group: "leadership",
  isVisible: true,
};

describe("staffSchema", () => {
  it("accepts a valid person", () => {
    expect(staffSchema.safeParse(valid).success).toBe(true);
  });

  it("requires a name and a role", () => {
    expect(staffSchema.safeParse({ ...valid, name: " " }).success).toBe(false);
    expect(staffSchema.safeParse({ ...valid, roleTitle: "" }).success).toBe(false);
  });

  it("rejects unknown groups and bad photo ids", () => {
    expect(staffSchema.safeParse({ ...valid, group: "board" }).success).toBe(false);
    expect(staffSchema.safeParse({ ...valid, photoId: "abc" }).success).toBe(false);
  });
});
