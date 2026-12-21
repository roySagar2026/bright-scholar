import { expect, type Page } from "@playwright/test";

export interface TestUser {
  email: string;
  password: string;
}

export const ADMIN: TestUser = {
  email: process.env.E2E_ADMIN_EMAIL ?? "admin@brightscholar.com",
  password: process.env.E2E_ADMIN_PASSWORD ?? "Sagar-Admin@1234",
};

export const EDITOR: TestUser = {
  email: process.env.E2E_EDITOR_EMAIL ?? "editor@brightscholar.example",
  password: process.env.E2E_EDITOR_PASSWORD ?? "ChangeMe-Dev-12345",
};

export async function signIn(page: Page, user: TestUser) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin(\?.*)?$/);
}

/** If the Cloudflare test widget is on the page (local machines), wait until it has passed. */
export async function waitForSecurityCheck(page: Page) {
  if ((await page.locator('[aria-label="Security check"]').count()) === 0) return;
  await expect(page.locator('input[name="cf-turnstile-response"]')).not.toHaveValue("", {
    timeout: 30_000,
  });
}

export const EMPTY_STATE = { cookies: [], origins: [] } as {
  cookies: [];
  origins: [];
};
