import { expect, test } from "./fixtures";

test.describe("Quick Contact", () => {
  test("is one navigation landmark with three correct links", async ({ page }) => {
    await page.goto("/");

    const nav = page.getByRole("navigation", { name: "Quick contact" });
    await expect(nav).toHaveCount(1);

    const email = nav.getByRole("link", { name: "Email the school" });
    const call = nav.getByRole("link", { name: "Call the school" });
    const whatsapp = nav.getByRole("link", { name: /WhatsApp/ });

    // Phone: only the number, no message. Email: a blank message. Only WhatsApp has a pre-filled text.
    await expect(call).toHaveAttribute("href", /^tel:\+\d{1,4}[0-9X]{10}$/);
    await expect(email).toHaveAttribute("href", /^mailto:[^?\s]+$/);
    await expect(whatsapp).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/\d{1,4}[0-9X]{10}\?text=\S+$/,
    );
    await expect(whatsapp).toHaveAttribute("target", "_blank");
    await expect(whatsapp).toHaveAttribute("rel", /noopener/);
  });

  test("works as a bottom bar on a phone and never covers the footer", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "phone layout only");
    await page.goto("/");

    const viewport = page.viewportSize();
    const nav = page.getByRole("navigation", { name: "Quick contact" });
    const links = [
      nav.getByRole("link", { name: "Email the school" }),
      nav.getByRole("link", { name: "Call the school" }),
      nav.getByRole("link", { name: /WhatsApp/ }),
    ];

    const navBox = await nav.boundingBox();
    expect(viewport).not.toBeNull();
    expect(navBox).not.toBeNull();
    if (!viewport || !navBox) return;

    // Fixed to the bottom edge, full width.
    expect(Math.abs(navBox.y + navBox.height - viewport.height)).toBeLessThanOrEqual(1);
    expect(navBox.width).toBeGreaterThanOrEqual(viewport.width - 2);

    // Three equal-width, easy-to-tap buttons.
    const boxes = await Promise.all(links.map((link) => link.boundingBox()));
    const widths = boxes.map((box) => box?.width ?? 0);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(2);
    for (const box of boxes) expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);

    // At the end of the page, the last line of the footer sits above the bar.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const copyright = await page.getByText(/All rights reserved/).boundingBox();
    const barAfterScroll = await nav.boundingBox();
    expect(copyright).not.toBeNull();
    expect(barAfterScroll).not.toBeNull();
    if (!copyright || !barAfterScroll) return;
    expect(copyright.y + copyright.height).toBeLessThanOrEqual(barAfterScroll.y + 1);
  });

  test("floats as a vertical stack at the right on desktop", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop layout only");
    await page.goto("/");

    const viewport = page.viewportSize();
    const nav = page.getByRole("navigation", { name: "Quick contact" });
    const boxes = await Promise.all(
      [
        nav.getByRole("link", { name: "Email the school" }),
        nav.getByRole("link", { name: "Call the school" }),
        nav.getByRole("link", { name: /WhatsApp/ }),
      ].map((link) => link.boundingBox()),
    );

    expect(viewport).not.toBeNull();
    if (!viewport) return;

    for (const box of boxes) {
      expect(box).not.toBeNull();
      expect(box?.x ?? 0).toBeGreaterThan(viewport.width - 120);
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    // Stacked top to bottom, not side by side.
    expect(boxes[1]?.y ?? 0).toBeGreaterThan(boxes[0]?.y ?? 0);
    expect(boxes[2]?.y ?? 0).toBeGreaterThan(boxes[1]?.y ?? 0);
  });

  test("shows a hover or focus label on desktop", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop layout only");
    await page.goto("/");
    const whatsapp = page
      .getByRole("navigation", { name: "Quick contact" })
      .getByRole("link", { name: /WhatsApp/ });
    await whatsapp.focus();
    await expect(whatsapp.getByText("WhatsApp", { exact: true })).toBeVisible();
  });
});
