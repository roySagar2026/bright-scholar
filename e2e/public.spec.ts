import { expect, test } from "./fixtures";

const PAGES = [
  ["Home", "/"],
  ["About", "/about"],
  ["Key facts", "/about/facts"],
  ["Courses", "/academics/course"],
  ["Fee structure", "/academics/fees"],
  ["Syllabus", "/academics/syllabus"],
  ["Facilities", "/facilities"],
  ["Admissions", "/admissions"],
  ["Contact", "/contact"],
  ["Gallery", "/gallery"],
  ["Notices", "/notices"],
  ["FAQs", "/faqs"],
] as const;

test.describe("public pages", () => {
  for (const [name, path] of PAGES) {
    test(`${name} (${path}) loads with the basics in place`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);

      await expect(page).toHaveTitle(/\S/);
      await expect(page.locator("html")).toHaveAttribute("lang", "en-IN");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("banner")).toBeVisible();
      await expect(page.getByRole("main")).toBeVisible();
      await expect(page.getByRole("contentinfo")).toBeVisible();
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\//);
    });
  }

  test("nothing scrolls sideways on a phone", async ({ page, isMobile }) => {
    test.skip(!isMobile, "phone layout only");

    for (const [, path] of PAGES) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} is ${overflow}px wider than the screen`).toBeLessThanOrEqual(1);
    }
  });

  test("the skip link moves focus into the page", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard test");
    await page.goto("/about");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });
});

test.describe("structured data", () => {
  async function graphOf(page: import("@playwright/test").Page) {
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    return blocks.flatMap((text) => {
      const data = JSON.parse(text) as { "@graph"?: Record<string, unknown>[] };
      return data["@graph"] ?? [];
    });
  }

  const typesOf = (nodes: Record<string, unknown>[]) =>
    nodes.flatMap((node) => (Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]));

  test("every page describes the school and the website", async ({ page }) => {
    await page.goto("/");
    const types = typesOf(await graphOf(page));
    expect(types).toEqual(
      expect.arrayContaining(["School", "LocalBusiness", "WebSite", "WebPage"]),
    );
  });

  test("inner pages add a breadcrumb", async ({ page }) => {
    await page.goto("/about");
    expect(typesOf(await graphOf(page))).toContain("BreadcrumbList");
  });

  test("the FAQ page lists its questions", async ({ page }) => {
    await page.goto("/faqs");
    expect(typesOf(await graphOf(page))).toContain("FAQPage");
  });

  test("a notice is marked up as a news article", async ({ page }) => {
    await page.goto("/notices");
    await page.locator('a[href^="/notices/"]').first().click();
    await expect(page.locator("h1")).toHaveCount(1);
    expect(typesOf(await graphOf(page))).toContain("NewsArticle");
  });
});

test.describe("search and AI files", () => {
  test("sitemap.xml lists the key facts page", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("/about/facts");
  });

  test("robots.txt exists and is valid", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);
    expect(await response.text()).toMatch(/User-Agent: \*/i);
  });

  test("llms.txt and llms-full.txt are plain Markdown", async ({ request }) => {
    const short = await request.get("/llms.txt");
    expect(short.status()).toBe(200);
    expect(await short.text()).toMatch(/^# .+\n\n> .+/);

    const full = await request.get("/llms-full.txt");
    expect(full.status()).toBe(200);
    expect(await full.text()).toContain("## Facts and their sources");
  });
});

test.describe("missing pages and redirects", () => {
  test.use({ allowConsoleErrors: true });

  test("an unknown address returns a real 404 page", async ({ page }) => {
    const response = await page.goto("/this-page-does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: /find that page/i })).toBeVisible();
    await expect(page.getByRole("link", { name: "Go to the home page" })).toBeVisible();
  });

  test("an old address redirects to the new page", async ({ page }) => {
    await page.goto("/about-us");
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.locator("h1")).toHaveCount(1);
  });
});
