import { test, expect } from "@playwright/test";
test.use({
  viewport: { width: 360, height: 820 },
  hasTouch: true,
  isMobile: true,
});
test("mobile contact, navigation, category and PDF", async ({ page }) => {
  await page.goto("/en");
  await page.locator(".menu").tap();
  await page.locator("nav a").last().tap();
  await expect(page.locator("#visit h2")).toBeInViewport();
  await page.locator(".dock button").first().tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("button").tap();
  await page.locator(".dock a").tap();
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
  await page.locator(".track a").last().tap();
  await expect(page.locator(".inventory article")).toHaveCount(4);
  await expect(page.getByRole("searchbox")).toBeInViewport();
  await page.locator(".ribbon button").tap();
  await expect(page.locator(".ribbon")).toHaveClass(/paused/);
});
