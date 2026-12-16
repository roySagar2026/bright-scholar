import { describe, expect, it } from "vitest";
import { type AdmissionFormInput, admissionFormSchema } from "./admission";

const valid: AdmissionFormInput = {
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
  heardFrom: "",
  notes: "",
  consent: true,
};

const check = (patch: Partial<AdmissionFormInput>) =>
  admissionFormSchema.safeParse({ ...valid, ...patch });

describe("admissionFormSchema", () => {
  it("accepts a complete application", () => {
    expect(check({}).success).toBe(true);
  });

  it("allows the optional fields to be empty", () => {
    expect(check({ guardianEmail: "", previousSchool: "", notes: "", heardFrom: "" }).success).toBe(
      true,
    );
  });

  it("requires consent", () => {
    expect(check({ consent: false }).success).toBe(false);
  });

  it("rejects a bad phone number or email", () => {
    expect(check({ guardianPhone: "12345" }).success).toBe(false);
    expect(check({ guardianEmail: "not-an-email" }).success).toBe(false);
  });

  it("rejects impossible, future and very old dates of birth", () => {
    expect(check({ dateOfBirth: "2022-02-31" }).success).toBe(false);
    expect(check({ dateOfBirth: "2999-01-01" }).success).toBe(false);
    expect(check({ dateOfBirth: "1990-01-01" }).success).toBe(false);
  });

  it("requires the student name, address and class", () => {
    expect(check({ studentName: "  " }).success).toBe(false);
    expect(check({ address: "" }).success).toBe(false);
    expect(check({ classApplying: "" }).success).toBe(false);
  });

  it("rejects unknown choices", () => {
    expect(admissionFormSchema.safeParse({ ...valid, gender: "robot" }).success).toBe(false);
    expect(admissionFormSchema.safeParse({ ...valid, relationship: "" }).success).toBe(false);
  });
});
