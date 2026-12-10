import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { join } from "node:path";
import { FIXED_NOW, SHOT_VIEWPORT } from "./support/budget.constants";
import { collapseSidebar, openSheet, sidebar } from "./support/nav";

const SHOTS_DIR = process.env.SIDEBAR_SHOTS_DIR;
const SCHEMES = ["light", "dark"] as const;
const DESKTOP = { width: 1280, height: 800 } as const;
const NARROW_DESKTOP = { width: 1024, height: 768 } as const;

type Scheme = (typeof SCHEMES)[number];

async function prepare(page: Page, viewport: { width: number; height: number }, scheme: Scheme): Promise<void> {
  await page.setViewportSize(viewport);
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
  await page.clock.setFixedTime(FIXED_NOW);
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: "Essayer avec des données de démo" }).click();
  await expect(page.getByTestId("keep-total")).toBeVisible();
}

async function shoot(page: Page, name: string, width: number): Promise<void> {
  await page.screenshot({ path: join(SHOTS_DIR ?? "", `${name}.png`) });
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth, name).toBeLessThanOrEqual(width);
}

for (const scheme of SCHEMES) {
  test(`Sidebar: captures at 1280 px, ${scheme}`, async ({ page }) => {
    test.skip(!SHOTS_DIR, "set SIDEBAR_SHOTS_DIR to write the captures");
    await prepare(page, DESKTOP, scheme);
    await expect(sidebar(page)).toHaveAttribute("data-collapsed", "false");
    await shoot(page, `sidebar-after-1280-${scheme}`, DESKTOP.width);
    await page.goto("/bascule/simulateur");
    await expect(page.getByTestId("status-result-micro")).toBeVisible();
    await shoot(page, `sidebar-after-1280-${scheme}-bascule`, DESKTOP.width);
    await collapseSidebar(page);
    await shoot(page, `sidebar-after-1280-${scheme}-collapsed`, DESKTOP.width);
  });

  test(`Sidebar: captures at 360 px, ${scheme}`, async ({ page }) => {
    test.skip(!SHOTS_DIR, "set SIDEBAR_SHOTS_DIR to write the captures");
    await prepare(page, SHOT_VIEWPORT, scheme);
    await page.goto("/");
    await expect(page.getByTestId("keep-total")).toBeVisible();
    await shoot(page, `dock-360-${scheme}`, SHOT_VIEWPORT.width);
    await openSheet(page);
    await shoot(page, `sheet-360-${scheme}`, SHOT_VIEWPORT.width);
  });
}

test("Sidebar: capture at 1024 px, light", async ({ page }) => {
  test.skip(!SHOTS_DIR, "set SIDEBAR_SHOTS_DIR to write the captures");
  await prepare(page, NARROW_DESKTOP, "light");
  await shoot(page, "sidebar-after-1024-light", NARROW_DESKTOP.width);
});
