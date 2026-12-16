import { describe, expect, it } from "vitest";
import { readAdmissionDetails } from "./payload";

describe("readAdmissionDetails", () => {
  it("reads a saved admission application", () => {
    const details = readAdmissionDetails({
      student: { name: "Demo Student", dateOfBirth: "2022-01-15", gender: "female" },
      guardian: {
        name: "Demo Parent",
        relationship: "mother",
        phone: "9876543210",
        email: null,
        address: "Demo Road",
      },
      education: { classApplying: "Nursery", session: "2027-28" },
    });
    expect(details).toMatchObject({
      studentName: "Demo Student",
      guardianName: "Demo Parent",
      phone: "9876543210",
      email: "",
      classApplying: "Nursery",
      previousSchool: "",
    });
  });

  it("returns null for rows without an admission payload", () => {
    expect(readAdmissionDetails({})).toBeNull();
    expect(readAdmissionDetails(null)).toBeNull();
    expect(readAdmissionDetails("text")).toBeNull();
  });

  it("never throws on unexpected shapes", () => {
    expect(
      readAdmissionDetails({ student: "oops", guardian: [1, 2], education: 5 })?.studentName,
    ).toBe("");
  });
});
