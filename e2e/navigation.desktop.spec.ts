import { expect, test } from "@playwright/test";
import { mainNav } from "./support/nav";
import { NAV_PAGES, SECTIONS } from "./support/navigation.pages";

test.beforeEach(async ({ page }) => {
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: /données de démo/ }).click();
  await expect(page.getByTestId("keep-total")).toBeVisible();
});

test("sidebar lists every section and no dock is shown", async ({ page }) => {
  const sidebar = mainNav(page);
  await expect(sidebar).toHaveCount(1);
  await expect(sidebar).toBeVisible();
  for (const section of SECTIONS) await expect(sidebar.getByText(section, { exact: true }).first()).toBeVisible();
  await expect(sidebar.getByRole("button", { name: "Plus", exact: true })).toHaveCount(0);
});

for (const entry of NAV_PAGES) {
  test(`sidebar link ${entry.name} navigates and is the current page`, async ({ page }) => {
    const link = mainNav(page).getByRole("link", { name: entry.name, exact: true });
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${entry.path === "/" ? "/$" : entry.path}`));
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    await expect(mainNav(page).getByRole("link", { name: entry.name, exact: true })).toHaveAttribute("aria-current", "page");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, entry.path).toBeLessThanOrEqual(0);
  });
}
