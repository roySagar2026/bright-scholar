import { describe, expect, it } from "vitest";
import { publicEnv } from "@/lib/env.public";

describe("publicEnv", () => {
  it("falls back to safe defaults when variables are not set", () => {
    expect(publicEnv.NEXT_PUBLIC_SITE_NAME).toBe("AGM INTL SCHOOL");
    expect(publicEnv.NEXT_PUBLIC_SITE_URL).toBe("http://localhost:3000");
  });
});
