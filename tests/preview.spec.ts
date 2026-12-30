import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const l of ["en", "hi"])
  test(l + " layouts", async ({ page }) => {
    test.setTimeout(90000);
    const errs: string[] = [];
    page.on("pageerror", (e) => errs.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errs.push(m.text().slice(0, 120));
    });
    for (const width of [360, 768, 1280, 1920]) {
      await page.setViewportSize({
        width,
        height: width === 360 ? 820 : width === 1920 ? 1080 : 900,
      });
      await page.goto("/" + l);
      await page.waitForTimeout(2100);
      await page.screenshot({ path: "preview/" + l + width + ".png" });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      if (width === 1280 && l === "en") {
        console.log("pins", await page.locator(".pin-spacer").count());
        await page.locator(".model").click();
        await page.waitForTimeout(3300);
        await page.screenshot({ path: "preview/model.png" });
        console.log("canvas", await page.locator("canvas").count());
      }
      if (width === 360 && l === "en") {
        const r = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        console.log(
          "axe",
          r.violations.map((v) => [v.id, v.nodes[0].target, v.nodes.length]),
        );
      }
    }
    expect(errs).toEqual([]);
  });
test("discovery and local form", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.locator(".track a").nth(1).click();
  await expect(page.locator(".inventory article")).toHaveCount(4);
  await page.locator(".filters button").first().click();
  await page.getByRole("searchbox").fill("velora");
  await expect(page.locator(".inventory article")).toHaveCount(1);
  await page.locator(".inventory button").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator("form .btn").click();
  await expect(page.getByText(/Enter your name/)).toBeVisible();
  await page.locator("[name=name]").fill("Sample");
  await page.locator("[name=phone]").fill("9000000000");
  await page.locator("input[type=file]").setInputFiles("art/catalogue.png");
  await expect(page.locator("form img")).toBeVisible();
  await page.locator("form .btn").click();
  await expect(page.getByText("Demo complete")).toBeVisible();
  await page.locator(".question button").first().click();
  await expect(page.locator(".question button").first()).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator(".language").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "hi");
});
