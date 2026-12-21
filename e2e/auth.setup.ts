import { test as setup } from "@playwright/test";
import { ADMIN, signIn } from "./helpers";

setup("sign in as admin", async ({ page }) => {
  await signIn(page, ADMIN);
  await page.context().storageState({ path: ".auth/admin.json" });
});
