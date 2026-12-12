import { describe, expect, it } from "vitest";
import { type QuickContactRow, toQuickContactSettings } from "./quick-contact";

const row: QuickContactRow = {
  qcCountryCode: "91",
  qcCallNumber: "9876543210",
  qcWhatsappNumber: "9123456780",
  qcSchoolEmail: "info@school.example",
  qcWhatsappMessage: "Hello!",
  qcEmailPrefill: true,
  qcEmailSubject: "Enquiry",
  qcEmailBody: "Hi",
  qcShowEmail: true,
  qcShowCall: false,
  qcShowWhatsapp: true,
  qcFloatingPosition: "left",
};

describe("toQuickContactSettings", () => {
  it("maps database columns to the component config", () => {
    const result = toQuickContactSettings(row);
    expect(result.config).toMatchObject({
      countryCode: "91",
      phoneNumber: "9876543210",
      whatsappNumber: "9123456780",
      schoolEmail: "info@school.example",
      whatsappMessage: "Hello!",
      emailPrefill: true,
    });
    expect(result.show).toEqual({ email: true, call: false, whatsapp: true });
    expect(result.position).toBe("left");
  });

  it("drops blank values so the constants stay as fallbacks", () => {
    const result = toQuickContactSettings({ ...row, qcWhatsappMessage: "   ", qcEmailSubject: "" });
    expect(result.config).not.toHaveProperty("whatsappMessage");
    expect(result.config).not.toHaveProperty("emailSubject");
    expect(Object.values(result.config)).not.toContain(undefined);
  });
});
