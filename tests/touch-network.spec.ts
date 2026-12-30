import { test, expect } from "@playwright/test";
test.use({ hasTouch: true, isMobile: true });
for (const [width, height] of [
  [375, 667],
  [390, 844],
])
  test("finger scroll " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/en#story");
    await page.waitForTimeout(1300);
    const session = await page.context().newCDPSession(page);
    async function swipe(amount: number) {
      const y = amount > 0 ? height - 105 : 120;
      const point = (offset: number) => [{ x: width / 2, y: y - offset }];
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: point(0),
      });
      for (let i = 1; i <= 15; i++) {
        await session.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: point((i * amount) / 15),
        });
        await page.waitForTimeout(14);
      }
      await page.waitForTimeout(160);
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await page.waitForTimeout(120);
    }
    const count = page.locator(".node:visible");
    await expect(count).toHaveCount(1);
    await swipe(135);
    const dash = () =>
      page
        .locator(".trace")
        .first()
        .evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset));
    const halfway = await dash();
    console.log(width, halfway);
    expect(halfway).toBeGreaterThan(0);
    expect(halfway).toBeLessThan(
      await page
        .locator(".trace")
        .first()
        .evaluate((p) => (p as SVGPathElement).getTotalLength()),
    );
    await page.screenshot({ path: "preview/swipe-" + width + ".png" });
    await swipe(170);
    await expect(count).toHaveCount(2);
    await swipe(-165);
    await expect(count).toHaveCount(1);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(count).toHaveCount(5);
    await page.locator(".motionChoice").tap();
    await expect(count).toHaveCount(1);
  });
