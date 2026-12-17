import { describe, expect, it } from "vitest";
import { DESCRIPTION_LIMITS, lengthState, TITLE_LIMITS } from "./lengths";

describe("lengthState", () => {
  it("classifies titles", () => {
    expect(lengthState(0, TITLE_LIMITS)).toBe("empty");
    expect(lengthState(12, TITLE_LIMITS)).toBe("short");
    expect(lengthState(45, TITLE_LIMITS)).toBe("good");
    expect(lengthState(60, TITLE_LIMITS)).toBe("good");
    expect(lengthState(61, TITLE_LIMITS)).toBe("long");
  });

  it("classifies descriptions", () => {
    expect(lengthState(100, DESCRIPTION_LIMITS)).toBe("good");
    expect(lengthState(180, DESCRIPTION_LIMITS)).toBe("long");
  });
});
