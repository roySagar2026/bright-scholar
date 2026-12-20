import { describe, expect, it } from "vitest";
import {
  findRuleProblem,
  isReservedPath,
  normalizePath,
  type RedirectRule,
  resolveRedirect,
} from "./paths";

const rule = (fromPath: string, toPath: string, statusCode = 301): RedirectRule => ({
  fromPath,
  toPath,
  statusCode,
});

describe("normalizePath", () => {
  it("ignores case, trailing slashes, queries and fragments", () => {
    expect(normalizePath("/Old-Page/")).toBe("/old-page");
    expect(normalizePath("/old-page?x=1#top")).toBe("/old-page");
    expect(normalizePath("old-page")).toBe("/old-page");
    expect(normalizePath("//a//b")).toBe("/a/b");
    expect(normalizePath("/")).toBe("/");
  });

  it("decodes percent-encoding and survives bad encoding", () => {
    expect(normalizePath("/about%2Dus")).toBe("/about-us");
    expect(normalizePath("/%E0%A4%A")).toBe("/%e0%a4%a");
  });
});

describe("isReservedPath", () => {
  it("protects admin, api, media and system files", () => {
    for (const path of [
      "/admin",
      "/admin/pages",
      "/API/x",
      "/media/a.webp",
      "/preview/home",
      "/sitemap.xml",
      "/robots.txt",
    ]) {
      expect(isReservedPath(path)).toBe(true);
    }
    expect(isReservedPath("/about")).toBe(false);
    expect(isReservedPath("/administration")).toBe(false);
  });
});

describe("resolveRedirect", () => {
  it("returns null when nothing matches", () => {
    expect(resolveRedirect([rule("/a", "/b")], "/zzz")).toBeNull();
  });

  it("matches loosely and keeps the permanent flag", () => {
    expect(resolveRedirect([rule("/about-us", "/about")], "/About-Us/")).toEqual({
      to: "/about",
      status: 301,
    });
  });

  it("follows chains to the final target and is temporary if any hop is", () => {
    const rules = [rule("/a", "/b"), rule("/b", "/c", 302), rule("/c", "https://example.com/new")];
    expect(resolveRedirect(rules, "/a")).toEqual({ to: "https://example.com/new", status: 302 });
  });

  it("returns null for loops and overly long chains", () => {
    expect(resolveRedirect([rule("/a", "/b"), rule("/b", "/a")], "/a")).toBeNull();
    const long = Array.from({ length: 12 }, (_, i) => rule(`/p${i}`, `/p${i + 1}`));
    expect(resolveRedirect(long, "/p0")).toBeNull();
  });

  it("keeps an anchor on the target", () => {
    expect(resolveRedirect([rule("/fees", "/academics/fees#nursery")], "/fees")?.to).toBe(
      "/academics/fees#nursery",
    );
  });
});

describe("findRuleProblem", () => {
  const existing = [rule("/old", "/new")];

  it("accepts a normal rule", () => {
    expect(findRuleProblem(existing, rule("/other", "/about"))).toBeNull();
    expect(findRuleProblem(existing, rule("/other", "https://example.com"))).toBeNull();
  });

  it("rejects the home page, system addresses and admin targets", () => {
    expect(findRuleProblem([], rule("/", "/about"))).toContain("home page");
    expect(findRuleProblem([], rule("/admin/x", "/about"))).toContain("system");
    expect(findRuleProblem([], rule("/x", "/admin"))).toContain("admin");
  });

  it("rejects self-redirects, duplicates and loops", () => {
    expect(findRuleProblem([], rule("/a", "/A/"))).toContain("same");
    expect(findRuleProblem(existing, rule("/OLD", "/else"))).toContain("already exists");
    expect(findRuleProblem(existing, rule("/new", "/old"))).toContain("loop");
  });
});
