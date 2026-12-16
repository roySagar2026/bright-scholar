import { describe, expect, it } from "vitest";
import { isBotSubmission } from "./bot-check";

describe("isBotSubmission", () => {
  const now = 1_000_000;

  it("flags a filled honeypot", () => {
    expect(isBotSubmission({ website: "http://spam.example", startedAt: now - 60_000, now })).toBe(
      true,
    );
  });

  it("flags a form submitted too quickly", () => {
    expect(isBotSubmission({ website: "", startedAt: now - 500, now })).toBe(true);
  });

  it("lets a normal visitor through", () => {
    expect(isBotSubmission({ website: "", startedAt: now - 45_000, now })).toBe(false);
  });
});
