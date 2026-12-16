import { describe, expect, it, vi } from "vitest";
import { verifyTurnstileToken } from "./turnstile-core";

const reply = (body: unknown, ok = true) =>
  vi.fn().mockResolvedValue({ ok, json: async () => body }) as unknown as typeof fetch;

describe("verifyTurnstileToken", () => {
  it("returns true when Cloudflare says success", async () => {
    expect(
      await verifyTurnstileToken({ token: "t", secret: "s", fetchImpl: reply({ success: true }) }),
    ).toBe(true);
  });

  it("returns false when Cloudflare rejects the token", async () => {
    const fetchImpl = reply({ success: false, "error-codes": ["timeout-or-duplicate"] });
    expect(await verifyTurnstileToken({ token: "t", secret: "s", fetchImpl })).toBe(false);
  });

  it("returns false without calling Cloudflare when there is no token", async () => {
    const fetchImpl = reply({ success: true });
    expect(await verifyTurnstileToken({ token: "", secret: "s", fetchImpl })).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("fails closed on network errors and bad responses", async () => {
    const broken = vi.fn().mockRejectedValue(new Error("offline")) as unknown as typeof fetch;
    expect(await verifyTurnstileToken({ token: "t", secret: "s", fetchImpl: broken })).toBe(false);
    expect(
      await verifyTurnstileToken({ token: "t", secret: "s", fetchImpl: reply({}, false) }),
    ).toBe(false);
  });

  it("sends the secret, token and visitor IP", async () => {
    const fetchImpl = reply({ success: true });
    await verifyTurnstileToken({ token: "tok", secret: "sec", ip: "203.0.113.5", fetchImpl });
    const call = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      { body: URLSearchParams },
    ];
    expect(call[1].body.get("secret")).toBe("sec");
    expect(call[1].body.get("response")).toBe("tok");
    expect(call[1].body.get("remoteip")).toBe("203.0.113.5");
  });
});
