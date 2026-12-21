import { describe, expect, it } from "vitest";
import { serializeJsonLd } from "./serialize";

describe("serializeJsonLd", () => {
  it("never contains a raw < character", () => {
    const output = serializeJsonLd({ text: "</script><script>alert(1)</script>" });
    expect(output).not.toContain("<");
    expect(output).toContain("\\u003c/script>");
  });

  it("still parses back to the same data", () => {
    const data = { a: "x < y", b: ["\u2028", 2], c: { d: true } };
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });
});
