import { test, expect } from "@playwright/test";
test("pointer, chapter, drawer and keyboard", async ({ page }) => {
  test.setTimeout(60000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 100));
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en");
  await expect(page.locator(".pin-spacer")).toHaveCount(2);
  await expect(page.locator(".track article")).toHaveCount(6);
  await page.locator(".picker summary").click();
  await page
    .locator("#categoryPicker")
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await page.locator(".choices a").nth(2).hover();
  await expect(page.locator("#categoryPicker")).toHaveAttribute(
    "data-active",
    "2",
  );
  await page.locator(".plate").hover();
  await page.locator(".panelNav button").last().click();
  await expect(page.locator("#categoryPicker")).toHaveAttribute(
    "data-active",
    "3",
  );
  await page.locator(".picker summary").click();
  await page.locator(".photoButton").first().hover();
  await page.locator(".photoButton").first().click();
  await expect(page.locator(".drawer")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".photoButton").first()).toBeFocused();
  await page.getByRole("searchbox").fill("baby");
  await expect(page.locator(".inventory article")).toHaveCount(4);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await expect(page.locator("#cursor")).toHaveCount(0);
  expect(errors).toEqual([]);
});
