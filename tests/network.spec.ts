import { test, expect } from "@playwright/test";
test("care wires follow scroll in both directions", async ({ page }) => {
  test.setTimeout(100000);
  for (const width of [1280, 360, 768, 1920]) {
    await page.setViewportSize({ width, height: width === 360 ? 820 : 900 });
    await page.goto("/en");
    await page.waitForTimeout(1100);
    const go = async (progress: number) => {
      await page.locator("#story").evaluate((section, f) => {
        const pin = section.querySelector(".carePin")!;
        window.scrollTo({
          top:
            scrollY +
            section.getBoundingClientRect().top +
            (section.clientHeight - pin.clientHeight) * f,
          behavior: "instant",
        });
      }, progress);
      await page.waitForTimeout(120);
    };
    const visible = page.locator(".node:visible");
    const wire = page.locator(".trace");
    await go(0);
    await expect(visible).toHaveCount(1);
    for (let i = 0; i < 4; i++) {
      await go((i + 0.33) / 4);
      await expect(visible).toHaveCount(i + 1);
      const offset = await wire
        .nth(i)
        .evaluate(
          (path) =>
            parseFloat(getComputedStyle(path).strokeDashoffset) /
            (Number(path.getAttribute("pathLength")) ||
              (path as SVGPathElement).getTotalLength()),
        );
      expect(offset).toBeGreaterThan(0.4);
      expect(offset).toBeLessThan(0.6);
      await go((i + 0.86) / 4);
      await expect(visible).toHaveCount(i + 2);
      await expect(wire.nth(i)).toHaveCSS("stroke-dashoffset", "0px");
      await expect(page.locator(".signal").nth(i)).toHaveCSS("opacity", "1");
      expect(
        Math.abs((await page.locator(".carePin").boundingBox())!.y),
      ).toBeLessThan(2);
    }
    await go(1);
    await page.screenshot({ path: "preview/care-" + width + ".png" });
    await go(1.12);
    expect((await page.locator(".carePin").boundingBox())!.y).toBeLessThan(-30);
    await go(0.56);
    await expect(visible).toHaveCount(3);
    await go(0);
    await expect(visible).toHaveCount(1);
    await page.locator(".node0").click();
    await expect(page.getByRole("searchbox")).toBeInViewport();
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".carePin")).not.toHaveCSS("position", "sticky");
  await expect(page.locator(".node:visible")).toHaveCount(5);
});
