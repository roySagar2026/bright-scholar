import { describe, expect, it } from "vitest";
import { type FacilityInput, facilitySchema } from "./facilities";

const valid: FacilityInput = {
  name: "Science Lab",
  summary: "Simple experiments that spark curiosity.",
  description: "",
  iconName: "FlaskConical",
  imageId: "",
  isVisible: true,
};

describe("facilitySchema", () => {
  it("accepts a valid facility", () => {
    expect(facilitySchema.safeParse(valid).success).toBe(true);
  });

  it("requires a name and a summary", () => {
    expect(facilitySchema.safeParse({ ...valid, name: " " }).success).toBe(false);
    expect(facilitySchema.safeParse({ ...valid, summary: "" }).success).toBe(false);
  });

  it("only accepts known icons", () => {
    expect(facilitySchema.safeParse({ ...valid, iconName: "Skull" }).success).toBe(false);
  });

  it("rejects an image id that is not a UUID", () => {
    expect(facilitySchema.safeParse({ ...valid, imageId: "photo.jpg" }).success).toBe(false);
  });
});
