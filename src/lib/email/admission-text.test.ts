import { describe, expect, it } from "vitest";
import type { AdmissionFormInput } from "@/lib/validation/admission";
import { buildParentConfirmation, buildSchoolNotification, oneLine } from "./admission-text";

const data: AdmissionFormInput = {
  studentName: "Demo Student",
  dateOfBirth: "2022-01-15",
  gender: "female",
  guardianName: "Demo Parent",
  relationship: "mother",
  guardianPhone: "+91 98765 43210",
  guardianEmail: "parent@example.com",
  guardianOccupation: "",
  address: "Demo Road, Cooch Behar",
  classApplying: "Nursery",
  session: "2027-28",
  previousSchool: "",
  lastClass: "",
  heardFrom: "friends_family",
  notes: "",
  consent: true,
};

describe("oneLine", () => {
  it("removes line breaks so headers cannot be injected", () => {
    expect(oneLine("Name\r\nBcc: attacker@evil.test")).toBe("Name Bcc: attacker@evil.test");
  });
});

describe("buildSchoolNotification", () => {
  const { subject, text } = buildSchoolNotification({
    data,
    phone: "9876543210",
    reference: "BS-3F9A1C",
    schoolName: "AGM INTL SCHOOL",
    inboxUrl: "http://localhost:3000/admin/inquiries",
  });

  it("has a clear subject", () => {
    expect(subject).toBe("New admission enquiry BS-3F9A1C: Demo Student (Nursery)");
  });

  it("lists all three sections and the contact number", () => {
    expect(text).toContain("STUDENT");
    expect(text).toContain("PARENT / GUARDIAN");
    expect(text).toContain("EDUCATION");
    expect(text).toContain("Mobile: 9876543210");
    expect(text).toContain("Heard about us from: Friends or family");
  });

  it("shows a dash for empty optional fields", () => {
    expect(text).toContain("Previous school: -");
  });

  it("keeps a malicious name on one subject line", () => {
    const result = buildSchoolNotification({
      data: { ...data, studentName: "Eve\r\nBcc: x@evil.test" },
      phone: "9876543210",
      reference: "BS-000000",
      schoolName: "AGM INTL SCHOOL",
      inboxUrl: "x",
    });
    expect(result.subject).not.toMatch(/[\r\n]/);
  });
});

describe("buildParentConfirmation", () => {
  it("includes the reference, class and session", () => {
    const { subject, text } = buildParentConfirmation({
      data,
      phone: "9876543210",
      reference: "BS-3F9A1C",
      schoolName: "AGM INTL SCHOOL",
    });
    expect(subject).toContain("BS-3F9A1C");
    expect(text).toContain("Nursery");
    expect(text).toContain("2027-28");
    expect(text).toContain("9876543210");
  });
});
