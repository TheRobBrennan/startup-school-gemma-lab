import { expect, test } from "@playwright/test";

test("shows the API greeting and links to privacy at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await expect(page.getByText("Hello from the Startup School Gemma Lab API")).toBeVisible();
  await page.getByRole("link", { name: "Privacy" }).click();
  await expect(page.getByRole("switch")).toHaveText("Analytics: On");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
