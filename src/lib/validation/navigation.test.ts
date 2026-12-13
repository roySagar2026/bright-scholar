import { describe, expect, it } from "vitest";
import { type NavigationInput, navigationSchema } from "./navigation";

const item = (patch: Record<string, unknown> = {}) => ({
  label: "Home",
  href: "/",
  isVisible: true,
  opensInNewTab: false,
  children: [],
  ...patch,
});

const header = (items: unknown[]) => ({ menu: "header", items }) as NavigationInput;

describe("navigationSchema", () => {
  it("accepts internal paths and https links", () => {
    const result = navigationSchema.safeParse(
      header([
        item(),
        item({ label: "Facebook", href: "https://facebook.com/x", opensInNewTab: true }),
      ]),
    );
    expect(result.success).toBe(true);
  });

  it.each([
    "javascript:alert(1)",
    "//evil.com",
    "http://insecure.example",
    "about",
    "data:text/html,x",
  ])("rejects the link %s", (href) => {
    expect(navigationSchema.safeParse(header([item({ href })])).success).toBe(false);
  });

  it("requires a label", () => {
    expect(navigationSchema.safeParse(header([item({ label: "  " })])).success).toBe(false);
  });

  it("allows sub-items in the header but not the footer", () => {
    const child = {
      label: "Course",
      href: "/academics/course",
      isVisible: true,
      opensInNewTab: false,
    };
    expect(navigationSchema.safeParse(header([item({ children: [child] })])).success).toBe(true);
    expect(
      navigationSchema.safeParse({ menu: "footer", items: [item({ children: [child] })] }).success,
    ).toBe(false);
  });
});
