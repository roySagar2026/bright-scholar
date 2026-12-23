import { describe, expect, it } from "vitest";
import { type SiteSettingsInput, siteSettingsSchema } from "./site-settings";

const valid: SiteSettingsInput = {
  schoolName: "AGM INTL SCHOOL",
  tagline: "Small Steps, Big Dreams",
  address: "Cooch Behar",
  mapEmbedUrl: "",
  addressLocality: "Cooch Behar",
  addressRegion: "West Bengal",
  postalCode: "736101",
  googleBusinessUrl: "",
  foundedYear: "",
  accreditation: "",
  footerText: "",
  darkModeEnabled: false,
  logoLightId: null,
  logoDarkId: null,
  faviconId: null,
  phones: [{ value: "+91 XXXXXXXXXX" }],
  emails: [{ value: "info@brightscholar.example" }],
  socialLinks: [{ platform: "facebook", url: "https://facebook.com/brightscholar" }],
  topBarItems: [{ type: "phone", label: "+91 XXXXXXXXXX", href: "" }],
  brandColors: { primary: "#0f2f66", accent: "#f5b50a", trust: "#0b7a6e" },
  quickContact: {
    countryCode: "91",
    callNumber: "XXXXXXXXXX",
    whatsappNumber: "XXXXXXXXXX",
    schoolEmail: "info@brightscholar.example",
    whatsappMessage: "Hi, I am enquiring about admission.",
    emailPrefill: false,
    emailSubject: "Admission Enquiry",
    emailBody: "Hi, I am enquiring about admission.",
    showEmail: true,
    showCall: true,
    showWhatsapp: true,
    floatingPosition: "right",
  },
};

const withQuickContact = (patch: Partial<SiteSettingsInput["quickContact"]>) => ({
  ...valid,
  quickContact: { ...valid.quickContact, ...patch },
});

describe("siteSettingsSchema", () => {
  it("accepts valid settings, including placeholder phone numbers", () => {
    expect(siteSettingsSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects javascript: links in the top bar", () => {
    const bad = {
      ...valid,
      topBarItems: [{ type: "custom" as const, label: "x", href: "javascript:alert(1)" }],
    };
    expect(siteSettingsSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects invalid brand colors", () => {
    const bad = { ...valid, brandColors: { ...valid.brandColors, primary: "red" } };
    expect(siteSettingsSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects non-https social links", () => {
    const bad = { ...valid, socialLinks: [{ platform: "facebook" as const, url: "not a url" }] };
    expect(siteSettingsSchema.safeParse(bad).success).toBe(false);
  });

  it("validates the PIN code, year and Google Business link", () => {
    expect(siteSettingsSchema.safeParse({ ...valid, postalCode: "7361" }).success).toBe(false);
    expect(siteSettingsSchema.safeParse({ ...valid, foundedYear: "19" }).success).toBe(false);
    expect(
      siteSettingsSchema.safeParse({ ...valid, googleBusinessUrl: "http://x.test" }).success,
    ).toBe(false);
    expect(
      siteSettingsSchema.safeParse({
        ...valid,
        foundedYear: "2010",
        googleBusinessUrl: "https://g.page/x",
      }).success,
    ).toBe(true);
  });
});

describe("quickContact validation", () => {
  it("normalises the country code and number formatting", () => {
    const result = siteSettingsSchema.parse(
      withQuickContact({
        countryCode: "+91",
        callNumber: "98765 43210",
        whatsappNumber: "98765-43210",
      }),
    );
    expect(result.quickContact.countryCode).toBe("91");
    expect(result.quickContact.callNumber).toBe("9876543210");
    expect(result.quickContact.whatsappNumber).toBe("9876543210");
  });

  it("rejects numbers that are not 10 digits", () => {
    expect(siteSettingsSchema.safeParse(withQuickContact({ callNumber: "98765" })).success).toBe(
      false,
    );
    expect(
      siteSettingsSchema.safeParse(withQuickContact({ whatsappNumber: "09876543210" })).success,
    ).toBe(false);
  });

  it("rejects a bad country code", () => {
    expect(siteSettingsSchema.safeParse(withQuickContact({ countryCode: "abc" })).success).toBe(
      false,
    );
  });

  it("requires subject and body only when email pre-fill is on", () => {
    expect(
      siteSettingsSchema.safeParse(
        withQuickContact({ emailPrefill: false, emailSubject: "", emailBody: "" }),
      ).success,
    ).toBe(true);
    expect(
      siteSettingsSchema.safeParse(
        withQuickContact({ emailPrefill: true, emailSubject: "", emailBody: "" }),
      ).success,
    ).toBe(false);
  });
});
