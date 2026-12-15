import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("makes clean url slugs", () => {
    expect(slugify("Standard I")).toBe("standard-i");
    expect(slugify("  Pre-Nursery!! ")).toBe("pre-nursery");
    expect(slugify("Café Class")).toBe("cafe-class");
  });

  it("returns an empty string when nothing usable is left", () => {
    expect(slugify("!!!")).toBe("");
  });
});
