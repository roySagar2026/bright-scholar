import { describe, expect, it } from "vitest";
import {
  buildContactLinks,
  buildMailtoLink,
  buildTelLink,
  buildWhatsAppLink,
  type ContactConfig,
} from "./contact-links";

const config: ContactConfig = {
  countryCode: "91",
  phoneNumber: "9876543210",
  whatsappNumber: "9876543210",
  schoolEmail: "info@school.example",
  whatsappMessage: "Hi, I am enquiring about admission.",
  emailPrefill: false,
  emailSubject: "Admission Enquiry",
  emailBody: "Hi, I am enquiring about admission.",
};

describe("buildTelLink", () => {
  it("builds a tel: link with no message", () => {
    expect(buildTelLink("91", "9876543210")).toBe("tel:+919876543210");
  });

  it("cleans the country code, spaces and a leading zero", () => {
    expect(buildTelLink("+91 ", "098765 43210")).toBe("tel:+919876543210");
  });

  it("keeps the XXXXXXXXXX placeholder", () => {
    expect(buildTelLink("91", "XXXXXXXXXX")).toBe("tel:+91XXXXXXXXXX");
  });
});

describe("buildWhatsAppLink", () => {
  it("pre-fills the encoded default message", () => {
    expect(buildWhatsAppLink("91", "9876543210", "Hi, I am enquiring about admission.")).toBe(
      "https://wa.me/919876543210?text=Hi%2C%20I%20am%20enquiring%20about%20admission.",
    );
  });

  it("encodes special characters", () => {
    expect(buildWhatsAppLink("91", "9876543210", "Fees & timings? 100%")).toBe(
      "https://wa.me/919876543210?text=Fees%20%26%20timings%3F%20100%25",
    );
  });

  it("omits ?text= when the message is empty", () => {
    expect(buildWhatsAppLink("91", "9876543210", "   ")).toBe("https://wa.me/919876543210");
  });

  it("never includes a plus sign in the wa.me number", () => {
    expect(buildWhatsAppLink("+91", "9876543210", "")).toBe("https://wa.me/919876543210");
  });
});

describe("buildMailtoLink", () => {
  it("is a blank email when prefill is off", () => {
    const link = buildMailtoLink("info@school.example", {
      prefill: false,
      subject: "S",
      body: "B",
    });
    expect(link).toBe("mailto:info@school.example");
    expect(link).not.toContain("?");
  });

  it("adds an encoded subject and body when prefill is on", () => {
    expect(
      buildMailtoLink("info@school.example", {
        prefill: true,
        subject: "Admission Enquiry",
        body: "Hi, I am enquiring about admission.",
      }),
    ).toBe(
      "mailto:info@school.example?subject=Admission%20Enquiry&body=Hi%2C%20I%20am%20enquiring%20about%20admission.",
    );
  });
});

describe("buildContactLinks", () => {
  it("only WhatsApp carries a message by default", () => {
    const links = buildContactLinks(config);
    expect(links.tel).not.toContain("?");
    expect(links.mailto).not.toContain("?");
    expect(links.whatsapp).toContain("?text=");
  });
});
