import { describe, expect, it } from "vitest";
import { loginSchema, newUserSchema } from "./auth";

describe("loginSchema", () => {
  it("trims and lowercases the email", () => {
    const result = loginSchema.parse({ email: "  Admin@Example.COM ", password: "x" });
    expect(result.email).toBe("admin@example.com");
  });

  it("rejects an invalid email", () => {
    expect(loginSchema.safeParse({ email: "nope", password: "x" }).success).toBe(false);
  });
});

describe("newUserSchema", () => {
  it("requires a password of at least 12 characters", () => {
    const base = { email: "a@b.co", name: "Demo", role: "editor" as const };
    expect(newUserSchema.safeParse({ ...base, password: "short" }).success).toBe(false);
    expect(newUserSchema.safeParse({ ...base, password: "long-enough-pass" }).success).toBe(true);
  });
});
