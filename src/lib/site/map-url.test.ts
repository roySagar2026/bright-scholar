import { describe, expect, it } from "vitest";
import { directionsUrl, extractMapEmbedUrl } from "./map-url";

describe("extractMapEmbedUrl", () => {
  it("accepts a Google Maps embed link", () => {
    const url = "https://www.google.com/maps/embed?pb=!1m18!1m12!1d1234";
    expect(extractMapEmbedUrl(url)).toBe(url);
  });

  it("pulls the link out of a pasted <iframe> snippet", () => {
    const snippet =
      '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1d1&amp;x=2" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy"></iframe>';
    expect(extractMapEmbedUrl(snippet)).toBe("https://www.google.com/maps/embed?pb=!1m18!1d1&x=2");
  });

  it("accepts the simple link form with output=embed", () => {
    expect(
      extractMapEmbedUrl("https://maps.google.com/maps?q=Cooch%20Behar&output=embed"),
    ).toContain("output=embed");
  });

  it("returns null for empty input", () => {
    expect(extractMapEmbedUrl("   ")).toBeNull();
  });

  it.each([
    "https://evil.example/maps/embed?pb=1",
    "http://www.google.com/maps/embed?pb=1",
    "https://www.google.com/search?q=embed",
    "https://www.google.com/maps/embed.evil.com",
    "javascript:alert(1)",
    "just some text",
    '<iframe src="https://evil.example/x"></iframe>',
    "<script>alert(1)</script>",
  ])("rejects %s", (input) => {
    expect(extractMapEmbedUrl(input)).toBeNull();
  });
});

describe("directionsUrl", () => {
  it("encodes the address", () => {
    expect(directionsUrl("Demo Road, Cooch Behar")).toBe(
      "https://www.google.com/maps/search/?api=1&query=Demo%20Road%2C%20Cooch%20Behar",
    );
  });
});
