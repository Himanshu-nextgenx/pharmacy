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
    await expect(page.locator(".careProgress")).toBeVisible();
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
    for (let step = 2; step <= 5; step++) {
      // Keep the final gesture shorter than the distance from reveal to unpin.
      for (let n = 0; n < 8 && (await count.count()) < step; n++)
        await swipe(step === 5 ? 76 : 115);
      await expect(count).toHaveCount(step);
      expect(
        Math.abs((await page.locator(".carePin").boundingBox())!.y),
      ).toBeLessThan(2);
    }
    await swipe(100);
    await expect(page.locator(".node4")).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: "preview/complete-" + width + ".png" });
    await swipe(190);
    expect((await page.locator(".carePin").boundingBox())!.y).toBeLessThan(-10);
    await page
      .locator("#story")
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(count).toHaveCount(5);
    await page.locator(".motionChoice").tap();
    await expect(count).toHaveCount(1);
  });
