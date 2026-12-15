import { describe, expect, it } from "vitest";
import { classDetailsSchema, feeItemsSchema, syllabusSchema } from "./classes";

describe("classDetailsSchema", () => {
  const valid = {
    name: "Nursery",
    ageLabel: "4+ years",
    shortDescription: "Early learning",
    overview: "",
    outcomes: [{ value: "Reads letters" }],
    curricular: [],
    isVisible: true,
  };

  it("accepts valid details", () => {
    expect(classDetailsSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects empty list rows", () => {
    expect(classDetailsSchema.safeParse({ ...valid, outcomes: [{ value: " " }] }).success).toBe(
      false,
    );
  });

  it("requires a name and an age", () => {
    expect(classDetailsSchema.safeParse({ ...valid, name: "" }).success).toBe(false);
    expect(classDetailsSchema.safeParse({ ...valid, ageLabel: "" }).success).toBe(false);
  });
});

describe("feeItemsSchema", () => {
  const item = {
    category: "tuition" as const,
    label: "Tuition fee",
    amountInr: 2000,
    frequency: "monthly" as const,
    isOptional: false,
    note: "",
  };

  it("accepts a valid fee item", () => {
    expect(feeItemsSchema.safeParse({ items: [item] }).success).toBe(true);
  });

  it("rejects negative, fractional and missing amounts", () => {
    expect(feeItemsSchema.safeParse({ items: [{ ...item, amountInr: -1 }] }).success).toBe(false);
    expect(feeItemsSchema.safeParse({ items: [{ ...item, amountInr: 10.5 }] }).success).toBe(false);
    expect(feeItemsSchema.safeParse({ items: [{ ...item, amountInr: Number.NaN }] }).success).toBe(
      false,
    );
  });

  it("rejects unknown categories", () => {
    expect(feeItemsSchema.safeParse({ items: [{ ...item, category: "bribe" }] }).success).toBe(
      false,
    );
  });
});

describe("syllabusSchema", () => {
  it("accepts topics one per line", () => {
    expect(
      syllabusSchema.safeParse({ subjects: [{ subject: "English", summary: "", topics: "A\nB" }] })
        .success,
    ).toBe(true);
  });

  it("rejects more than 30 topics", () => {
    const topics = Array.from({ length: 31 }, (_, i) => `Topic ${i}`).join("\n");
    expect(
      syllabusSchema.safeParse({ subjects: [{ subject: "English", summary: "", topics }] }).success,
    ).toBe(false);
  });
});
