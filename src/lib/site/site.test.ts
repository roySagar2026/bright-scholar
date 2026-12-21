import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";
import { buildBrandCss, resolveTopBarHref, toTelDigits } from "./format";

describe("contrastRatio", () => {
  it("is 21 for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 0);
  });
  it("passes AA for the default navy on white", () => {
    expect(contrastRatio("#0f2f66", "#ffffff")).toBeGreaterThan(4.5);
  });
  it("fails AA for light yellow on white", () => {
    expect(contrastRatio("#f5e6a0", "#ffffff")).toBeLessThan(4.5);
  });
  it("returns 0 for invalid colors", () => {
    expect(contrastRatio("red", "#ffffff")).toBe(0);
  });
});

describe("format helpers", () => {
  it("builds tel digits", () => {
    expect(toTelDigits("+91 98765-43210")).toBe("+919876543210");
    expect(toTelDigits("+91 XXXXXXXXXX")).toBe("+91XXXXXXXXXX");
  });

  it("derives top bar links", () => {
    expect(resolveTopBarHref({ type: "phone", label: "+91 12345 67890" })).toBe(
      "tel:+911234567890",
    );
    expect(resolveTopBarHref({ type: "email", label: "a@b.co" })).toBe("mailto:a@b.co");
    expect(resolveTopBarHref({ type: "address", label: "Somewhere" })).toBeUndefined();
    expect(resolveTopBarHref({ type: "custom", label: "Map", href: "/contact" })).toBe("/contact");
  });

  it("only emits valid hex colors", () => {
    expect(buildBrandCss({ primary: "#112233" })).toContain("--primary:#112233");
    expect(buildBrandCss({ primary: "#112233" })).toContain("--brand:#112233");
    expect(buildBrandCss({ primary: "red;} body{display:none" })).toBe("");
  });
});
