import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

const PAGES = [
  "/",
  "/about",
  "/academics/fees",
  "/facilities",
  "/admissions",
  "/contact",
  "/gallery",
  "/faqs",
  "/about/facts",
];

const RULES = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function scan(page: import("@playwright/test").Page) {
  // Scroll animations are off, so every section is fully visible when scanned.
  await page.emulateMedia({ reducedMotion: "reduce" });
  const results = await new AxeBuilder({ page }).withTags(RULES).analyze();
  const summary = results.violations.map(
    (violation) =>
      `${violation.id} (${violation.impact}): ${violation.help}\n` +
      violation.nodes
        .slice(0, 3)
        .map((node) => `   ${node.target.join(" ")}`)
        .join("\n"),
  );
  expect(summary, "accessibility violations").toEqual([]);
}

test.describe("accessibility (axe, WCAG 2.2 A and AA)", () => {
  for (const path of PAGES) {
    test(`${path} has no violations`, async ({ page }) => {
      await page.goto(path);
      await scan(page);
    });
  }

  test("the admin login page has no violations", async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      storageState: { cookies: [], origins: [] },
    });
    const page = await context.newPage();
    await page.goto("/admin/login");
    await scan(page);
    await context.close();
  });

  test("the admin dashboard has no violations", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop layout only");
    await page.goto("/admin");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await scan(page);
  });
});
