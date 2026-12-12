import { describe, expect, it } from "vitest";
import { type SiteSettingsInput, siteSettingsSchema } from "./site-settings";

const valid: SiteSettingsInput = {
  schoolName: "Bright Scholar",
  tagline: "Small Steps, Big Dreams",
  address: "Cooch Behar",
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
};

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
});
