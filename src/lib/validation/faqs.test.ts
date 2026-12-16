import { describe, expect, it } from "vitest";
import { type FaqInput, faqSchema } from "./faqs";

const valid: FaqInput = {
  question: "How do I apply for admission?",
  answer: "Fill in the online form.",
  category: "admissions",
  isVisible: true,
};

describe("faqSchema", () => {
  it("accepts a valid FAQ, with an empty category too", () => {
    expect(faqSchema.safeParse(valid).success).toBe(true);
    expect(faqSchema.safeParse({ ...valid, category: "" }).success).toBe(true);
  });

  it("requires a real question and an answer", () => {
    expect(faqSchema.safeParse({ ...valid, question: "Hi?" }).success).toBe(false);
    expect(faqSchema.safeParse({ ...valid, answer: "  " }).success).toBe(false);
  });
});
