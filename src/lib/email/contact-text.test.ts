import { describe, expect, it } from "vitest";
import { buildContactConfirmation, buildContactNotification } from "./contact-text";

describe("buildContactNotification", () => {
  const base = {
    name: "Demo Parent",
    phone: "9876543210",
    email: "",
    message: "What are the school timings?",
    reference: "BS-1A2B3C",
    schoolName: "AGM INTL SCHOOL",
    inboxUrl: "http://localhost:3000/admin/inquiries",
  };

  it("has a clear subject and includes the message and phone", () => {
    const { subject, text } = buildContactNotification(base);
    expect(subject).toBe("New message BS-1A2B3C from Demo Parent");
    expect(text).toContain("What are the school timings?");
    expect(text).toContain("Mobile: 9876543210");
    expect(text).toContain("Email: -");
  });

  it("keeps a malicious name on one subject line", () => {
    const { subject } = buildContactNotification({ ...base, name: "Eve\r\nBcc: x@evil.test" });
    expect(subject).not.toMatch(/[\r\n]/);
  });
});

describe("buildContactConfirmation", () => {
  it("repeats the message and the reference", () => {
    const { subject, text } = buildContactConfirmation({
      name: "Demo Parent",
      message: "Hello there",
      reference: "BS-1A2B3C",
      schoolName: "AGM INTL SCHOOL",
    });
    expect(subject).toContain("BS-1A2B3C");
    expect(text).toContain("Hello there");
  });
});
