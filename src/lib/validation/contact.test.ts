import { describe, expect, it } from "vitest";
import { type ContactFormInput, contactFormSchema } from "./contact";

const valid: ContactFormInput = {
  name: "Demo Parent",
  phone: "+91 98765 43210",
  email: "parent@example.com",
  message: "What are the school timings?",
};

const check = (patch: Partial<ContactFormInput>) =>
  contactFormSchema.safeParse({ ...valid, ...patch });

describe("contactFormSchema", () => {
  it("accepts a complete message", () => {
    expect(check({}).success).toBe(true);
  });

  it("allows the email to be empty", () => {
    expect(check({ email: "" }).success).toBe(true);
  });

  it("requires a name, a valid mobile number and a real message", () => {
    expect(check({ name: " " }).success).toBe(false);
    expect(check({ phone: "12345" }).success).toBe(false);
    expect(check({ message: "Hi" }).success).toBe(false);
  });

  it("rejects an invalid email and very long messages", () => {
    expect(check({ email: "nope" }).success).toBe(false);
    expect(check({ message: "x".repeat(1001) }).success).toBe(false);
  });
});
