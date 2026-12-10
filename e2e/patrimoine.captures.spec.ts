import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { join } from "node:path";
import { ID } from "./support/patrimoine.constants";
import { openSheet } from "./support/nav";
import { seedStatements } from "./support/patrimoine.seed";
import { SHOT_VIEWPORT } from "./support/releves.constants";

const SHOTS_DIR = process.env.PATRIMOINE_SHOTS_DIR;
const SCHEMES = ["light", "dark"] as const;
const DESKTOP_VIEWPORT = { width: 1280, height: 800 } as const;

const PAGES = [
  { name: "accueil", path: "/", ready: ID.dashboardNetWorth },
  { name: "patrimoine", path: "/patrimoine", ready: ID.patrimoineTotal },
  { name: "biens", path: "/patrimoine/biens", ready: null },
  { name: "echeances", path: "/echeances", ready: null },
] as const;

test.describe.configure({ timeout: 300_000 });

async function capture(page: Page, dir: string, name: string, width: number): Promise<void> {
  await page.screenshot({ path: join(dir, `${name}.png`), fullPage: true });
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth, name).toBeLessThanOrEqual(width);
}

async function visit(page: Page, path: string, ready: string | null): Promise<void> {
  await page.goto(path);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  if (ready) await expect(page.getByTestId(ready)).toBeVisible();
}

for (const scheme of SCHEMES) {
  test(`Patrimoine: captures at 360 px, ${scheme}`, async ({ page }) => {
    test.skip(!SHOTS_DIR, "set PATRIMOINE_SHOTS_DIR to write the captures");
    const dir = SHOTS_DIR ?? "";
    await page.setViewportSize(SHOT_VIEWPORT);
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await seedStatements(page);
    for (const item of PAGES) {
      await visit(page, item.path, item.ready);
      await capture(page, dir, `${item.name}-360-${scheme}`, SHOT_VIEWPORT.width);
    }
    await page.goto("/");
    await openSheet(page);
    await capture(page, dir, `plus-360-${scheme}`, SHOT_VIEWPORT.width);
  });

  test(`Patrimoine: captures at 1280 px, ${scheme}`, async ({ page }) => {
    test.skip(!SHOTS_DIR, "set PATRIMOINE_SHOTS_DIR to write the captures");
    const dir = SHOTS_DIR ?? "";
    await page.setViewportSize(SHOT_VIEWPORT);
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await seedStatements(page);
    await page.setViewportSize(DESKTOP_VIEWPORT);
    for (const item of PAGES.slice(0, 2)) {
      await visit(page, item.path, item.ready);
      await capture(page, dir, `${item.name}-1280-${scheme}`, DESKTOP_VIEWPORT.width);
    }
  });
}
