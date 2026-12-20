import { describe, expect, it } from "vitest";
import { type RedirectInput, redirectSchema } from "./redirects";

const valid: RedirectInput = { fromPath: "/about-us.html", toPath: "/about", statusCode: "301" };
const check = (patch: Partial<RedirectInput>) => redirectSchema.safeParse({ ...valid, ...patch });

describe("redirectSchema", () => {
  it("accepts paths and https targets", () => {
    expect(check({}).success).toBe(true);
    expect(check({ toPath: "https://example.com/new" }).success).toBe(true);
    expect(check({ toPath: "/academics/fees#nursery", statusCode: "302" }).success).toBe(true);
  });

  it.each(["about", "//evil.com", "/with space", "/a?b=1", "/a#b"])(
    "rejects the old address %s",
    (fromPath) => {
      expect(check({ fromPath }).success).toBe(false);
    },
  );

  it.each(["about", "//evil.com", "http://example.com", "javascript:alert(1)", "data:text/html,x"])(
    "rejects the new address %s",
    (toPath) => {
      expect(check({ toPath }).success).toBe(false);
    },
  );

  it("only accepts 301 or 302", () => {
    expect(check({ statusCode: "307" as never }).success).toBe(false);
  });
});
