import { EDITOR, EMPTY_STATE, signIn } from "./helpers";
import { expect, test } from "./fixtures";

test.describe("security headers", () => {
  test("every page sends the protective headers", async ({ request }) => {
    const response = await request.get("/");
    const headers = response.headers();

    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");

    const csp = headers["content-security-policy"] ?? "";
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'self'");
    // Only the production build is expected to forbid eval (the dev server needs it).
    if (!csp.includes("ws:")) expect(csp).not.toContain("unsafe-eval");
  });

  test("the admin is kept out of search engines", async ({ request }) => {
    const response = await request.get("/admin/login");
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
  });
});

test.describe("signed-out visitors", () => {
  test.use({ storageState: EMPTY_STATE });

  test("the admin and previews send them to the login page", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login$/);

    await page.goto("/preview/home");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("admin-only APIs refuse them", async ({ request }) => {
    expect((await request.get("/api/inquiries/export")).status()).toBe(401);
    expect((await request.post("/api/media")).status()).toBe(403);
  });

  test("a wrong password is rejected with a plain message", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(`nobody-${Date.now()}@example.com`);
    await page.getByLabel("Password").fill("not-the-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Invalid email or password." }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});

test.describe("editor role", () => {
  test.use({ storageState: EMPTY_STATE });

  test("cannot open admin-only screens or export data", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop layout only");
    await signIn(page, EDITOR);

    const sidebar = page.getByRole("navigation", { name: "Admin" });
    await expect(sidebar.getByRole("link", { name: "Inquiries" })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Site settings" })).toHaveCount(0);
    await expect(sidebar.getByRole("link", { name: "Users" })).toHaveCount(0);
    await expect(sidebar.getByRole("link", { name: "AI crawlers" })).toHaveCount(0);

    await page.goto("/admin/settings");
    await expect(page).toHaveURL(/forbidden=1/);
    await expect(page.getByRole("alert").filter({ hasText: "permission" })).toBeVisible();

    expect((await page.request.get("/api/inquiries/export")).status()).toBe(403);
  });
});
