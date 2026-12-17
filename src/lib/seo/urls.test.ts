import { describe, expect, it } from "vitest";
import { absoluteUrl, pagePath } from "./urls";

describe("absoluteUrl", () => {
  it("joins a path to the site URL without double slashes", () => {
    expect(absoluteUrl("/about", "https://example.com")).toBe("https://example.com/about");
    expect(absoluteUrl("/about", "https://example.com/")).toBe("https://example.com/about");
    expect(absoluteUrl("about", "https://example.com")).toBe("https://example.com/about");
  });

  it("leaves full URLs alone", () => {
    expect(absoluteUrl("https://cdn.example.com/a.jpg", "https://example.com")).toBe(
      "https://cdn.example.com/a.jpg",
    );
  });
});

describe("pagePath", () => {
  it("maps the home page and others", () => {
    expect(pagePath("")).toBe("/");
    expect(pagePath("academics/fees")).toBe("/academics/fees");
  });
});
