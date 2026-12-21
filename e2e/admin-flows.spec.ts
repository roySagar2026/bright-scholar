import { expect, test } from "./fixtures";
import { waitForSecurityCheck } from "./helpers";

// These tests change real data and clean up after themselves, so they run on the desktop profile only.
test.describe("admin changes reach the public site", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, "admin editing is covered on the desktop profile");
  });

  test("changing the WhatsApp message in Site settings updates the public button", async ({
    page,
  }) => {
    await page.goto("/admin/settings");
    const field = page.locator("#qc-wa-message");
    const original = await field.inputValue();
    const message = `Hello from the e2e test ${Date.now()}`;

    const save = async (value: string) => {
      await field.fill(value);
      await page.getByRole("button", { name: "Save changes" }).click();
      await expect(page.getByText("Settings saved")).toBeVisible();
    };

    try {
      await save(message);

      const link = page
        .getByRole("navigation", { name: "Quick contact" })
        .getByRole("link", { name: /WhatsApp/ });
      await expect(async () => {
        await page.goto("/");
        await expect(link).toHaveAttribute(
          "href",
          new RegExp(`text=${encodeURIComponent(message).replace(/\./g, "\\.")}`),
        );
      }).toPass({ timeout: 20_000 });
    } finally {
      await page.goto("/admin/settings");
      await save(original);
    }
  });

  test("a section added in the page builder appears after publishing", async ({ page }) => {
    const heading = `E2E section ${Date.now()}`;

    const removeSection = async () => {
      await page.goto("/admin/pages/home");
      const deleteButtons = page.getByRole("button", { name: /^Delete section \d+$/ });
      await deleteButtons.last().click();
      await page.getByRole("button", { name: "Publish" }).click();
      await expect(page.getByText("Published. The live page is updated.")).toBeVisible();
    };

    try {
      await page.goto("/admin/pages/home");
      await page.locator("#new-block-type").selectOption({ label: "Text section" });
      await page.getByRole("button", { name: "Add section" }).click();

      await page.getByLabel("Heading").last().fill(heading);
      await page.getByLabel("Text", { exact: true }).last().fill("Added by the end-to-end test.");

      await page.getByRole("button", { name: "Save draft" }).click();
      await expect(page.getByText("Draft saved")).toBeVisible();
      await page.getByRole("button", { name: "Publish" }).click();
      await expect(page.getByText("Published. The live page is updated.")).toBeVisible();

      await expect(async () => {
        await page.goto("/");
        await expect(page.getByRole("heading", { level: 2, name: heading })).toBeVisible();
      }).toPass({ timeout: 20_000 });
    } finally {
      await removeSection();
    }

    await expect(async () => {
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 2, name: heading })).toHaveCount(0);
    }).toPass({ timeout: 20_000 });
  });
});

test.describe("admission application", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, "the full flow runs on the desktop profile");
  });

  test("a submitted application shows up in the Inquiries inbox", async ({ page }) => {
    const child = `E2E Child ${Date.now()}`;
    const phone = `9${Math.floor(100_000_000 + Math.random() * 899_999_999)}`;
    const born = `${new Date().getFullYear() - 4}-01-15`;

    await page.goto("/admissions");
    await page.getByLabel("Student's full name").fill(child);
    await page.getByLabel("Date of birth").fill(born);
    await page.getByLabel("Gender").selectOption("female");
    await page.getByLabel("Parent or guardian's name").fill("E2E Parent");
    await page.getByLabel("Relationship to the student").selectOption("mother");
    await page.getByLabel("Mobile number").fill(phone);
    await page.getByLabel("Home address").fill("Demo Road, Cooch Behar");
    await page.getByLabel("Class applying for").selectOption({ index: 1 });
    await page.getByLabel(/I confirm the details above are correct/).check();

    await waitForSecurityCheck(page);
    // The form refuses submissions faster than a person could fill it in.
    await page.waitForTimeout(2500);
    await page.getByRole("button", { name: "Submit application" }).click();

    await expect(page.getByRole("heading", { name: "Application received" })).toBeVisible();
    const reference = (
      await page
        .getByText(/BS-[0-9A-F]{6}/)
        .first()
        .textContent()
    )?.match(/BS-[0-9A-F]{6}/)?.[0];
    expect(reference).toBeTruthy();

    try {
      await page.goto(`/admin/inquiries?q=${reference}`);
      const row = page.getByRole("link", { name: new RegExp(child) });
      await expect(row).toBeVisible();

      await row.click();
      await expect(page.getByRole("heading", { level: 1, name: child })).toBeVisible();
      await expect(page.getByText("Admission", { exact: false }).first()).toBeVisible();
      await expect(page.getByRole("link", { name: new RegExp(`Call ${phone}`) })).toBeVisible();
    } finally {
      await page.goto(`/admin/inquiries?q=${reference}`);
      const row = page.getByRole("link", { name: new RegExp(child) });
      if (await row.count()) {
        await row.click();
        await page.getByRole("button", { name: "Delete" }).click();
        await page.getByRole("button", { name: "Yes, delete permanently" }).click();
        await expect(page).toHaveURL(/\/admin\/inquiries$/);
      }
    }
  });
});
