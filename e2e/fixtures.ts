import { test as base, expect } from "@playwright/test";

interface Options {
  /** Set true only in tests that expect the browser to log errors (for example a 404 page). */
  allowConsoleErrors: boolean;
}

/** Every test fails if the page logs a console error: this catches CSP, hydration and script problems. */
export const test = base.extend<{ consoleGuard: void } & Options>({
  allowConsoleErrors: [false, { option: true }],
  consoleGuard: [
    async ({ page, allowConsoleErrors }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(`Uncaught: ${error.message}`));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });

      await use();

      if (!allowConsoleErrors) expect(errors, "errors in the browser console").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
