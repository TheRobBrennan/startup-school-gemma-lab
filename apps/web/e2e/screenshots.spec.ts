import { test, type Page } from "@playwright/test";

// Pictures for the before and after table in PR descriptions. Add a page here
// when a PR changes one that these do not show.
const label = process.env.PR_SHOTS_LABEL;
const sizes = { desktop: { width: 1280, height: 900 }, mobile: { width: 375, height: 812 } };

async function shot(page: Page, name: string, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.screenshot({ path: `/app/pr-shots/${label}-${name}.png`, fullPage: true });
}

for (const [size, viewport] of Object.entries(sizes)) {
  test(`captures the ${size} pages`, async ({ page }) => {
    test.skip(!label, "only for `make screenshots`");
    await page.setViewportSize(viewport);
    await shot(page, `home-${size}`, "/");
    await shot(page, `privacy-${size}`, "/privacy");
  });
}
