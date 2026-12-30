import { test, expect } from "@playwright/test";
test("scroll through all chapters on desktop", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en");
  await expect(page.locator(".pin-spacer")).toHaveCount(2);
  await page.waitForTimeout(1100);
  for (const id of [
    "story",
    "categories",
    "prescription",
    "catalogue",
    "about",
    "services",
    "visit",
  ]) {
    const y = await page.locator("#" + id).evaluate((el) => {
      const box = el.parentElement?.classList.contains("pin-spacer")
        ? el.parentElement
        : el;
      return box.getBoundingClientRect().top + scrollY;
    });
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(900);
    await page.screenshot({ path: "preview/" + id + ".png" });
  }
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(800);
  await page.locator(".hero .btn").click();
  await expect(page.getByRole("searchbox")).toBeInViewport();
});
