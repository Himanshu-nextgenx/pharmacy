import { test, expect } from "@playwright/test";
test.use({
  viewport: { width: 360, height: 820 },
  hasTouch: true,
  isMobile: true,
});
test("mobile scroll drives each chapter", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator(".paper")).toHaveAttribute("style", /transform/);
  for (const selector of [
    ".device",
    "#catalogue h2",
    ".inventory article",
    "#about h2",
    "#services h2",
    "#visit h2",
    ".question",
    ".closing h2",
    "footer > .wrap",
  ]) {
    const el = page.locator(selector).first();
    const animated = selector === ".device" ? page.locator(".paper") : el;
    const sample = async (fraction: number) => {
      await el.evaluate((node, fraction) => {
        window.scrollBy({
          top: node.getBoundingClientRect().top - innerHeight * fraction,
          behavior: "instant",
        });
      }, fraction);
      await page.waitForTimeout(120);
      return animated.evaluate((node) => getComputedStyle(node).transform);
    };
    const before = await sample(0.96);
    expect(await sample(0.54), selector).not.toBe(before);
  }
});
test("mobile contact, navigation, category and PDF", async ({ page }) => {
  await page.goto("/en");
  await page.locator(".menu").tap();
  await page.locator("nav a").last().tap();
  await expect(page.locator("#visit h2")).toBeInViewport();
  const call = page.locator('.dock a[href^="tel:"]');
  await expect(call).toHaveAttribute("href", "tel:+918000752460");
  await expect(page.locator('#visit a[href="tel:+918000752460"]')).toHaveCount(
    2,
  );
  // Verify the tap without launching an external dialer during tests.
  await call.evaluate((el) =>
    el.addEventListener("click", (e) => e.preventDefault(), { once: true }),
  );
  await call.tap();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.locator(".dock > button").tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("button").tap();
  await page.locator('.dock a[href="#prescription"]').tap();
  await expect(page.locator("form")).toBeInViewport();
  const input = page.locator("[type=file]");
  await input.setInputFiles({
    name: "sample.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("sample"),
  });
  await page.locator("form .btn").tap();
  await expect(page.locator("form [role=alert]")).toContainText("PDF");
  await input.setInputFiles({
    name: "sample.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.5\n%%EOF"),
  });
  await expect(page.locator("form a")).toHaveAttribute("href", /^blob:/);
  await page.getByText("Remove", { exact: false }).first().tap();
  await expect(page.locator("form a")).toHaveCount(0);
  await expect(page.locator("[name=phone]")).toHaveAttribute(
    "placeholder",
    "8000752460",
  );
  await page.locator("#categories").evaluate((host) =>
    window.scrollBy({
      top:
        host.getBoundingClientRect().bottom -
        host.firstElementChild!.clientHeight,
      behavior: "instant",
    }),
  );
  await expect(page.locator(".track a").last()).toBeInViewport();
  await page.locator(".track a").last().tap();
  await expect(page.locator(".inventory article")).toHaveCount(4);
  await expect(page.getByRole("searchbox")).toBeInViewport();
  await page.locator(".ribbon button").tap();
  await expect(page.locator(".ribbon")).toHaveClass(/paused/);
});

test("vertical touch scroll moves pharmacy panels in both directions", async ({
  page,
}) => {
  await page.goto("/en#categories");
  const host = page.locator("#categories[data-slides]");
  await expect(host).toBeAttached();
  await host.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  const session = await page.context().newCDPSession(page);
  async function swipe(up: boolean, moves = 20) {
    const point = (i: number) => [
      { x: 175, y: up ? 650 - (i * 460) / moves : 190 + (i * 460) / moves },
    ];
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: point(0),
    });
    for (let i = 1; i <= moves; i++) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: point(i),
      });
      await page.waitForTimeout(14);
    }
    await page.waitForTimeout(180);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  }
  const panels = page.locator(".track article");
  await expect(panels.first()).toBeInViewport({ ratio: 0.99 });
  await swipe(true);
  await expect(panels.nth(1)).toBeInViewport({ ratio: 0.99 });
  await page.screenshot({ path: "preview/mobile-categories.png" });
  await swipe(false);
  await expect(panels.first()).toBeInViewport({ ratio: 0.99 });
  await swipe(true, 5);
  await expect(panels.nth(1)).toBeInViewport({ ratio: 0.99 });
  await expect(page.locator(".categoryRail")).toBeInViewport();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".categoryRail")).toBeHidden();
  await expect(page.locator(".track")).toHaveCSS("display", "block");
});
