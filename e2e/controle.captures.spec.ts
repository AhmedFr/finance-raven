import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { join } from "node:path";
import { CONTROLE_NOW } from "./support/controle.constants";
import { declareWithReference } from "./support/controle.declaration";
import { openControle } from "./support/controle.points";
import { MONTH_IMPORTS, SHOT_VIEWPORT } from "./support/releves.constants";
import { importAll, openImportScreen } from "./support/releves.import";
import { seedBaseBackupLocal } from "./support/releves.seed";

const SHOTS_DIR = process.env.CONTROLE_SHOTS_DIR;
const SCHEMES = ["light", "dark"] as const;

test.describe.configure({ timeout: 300_000 });
test.use({ viewport: SHOT_VIEWPORT });

async function capture(page: Page, dir: string, scheme: string, name: string): Promise<void> {
  await page.screenshot({ path: join(dir, `${name}-${scheme}.png`), fullPage: true });
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width, `${name} ${scheme}`).toBeLessThanOrEqual(SHOT_VIEWPORT.width);
}

for (const scheme of SCHEMES) {
  test(`Contrôle: captures at 360 px, ${scheme}`, async ({ page }) => {
    test.skip(!SHOTS_DIR, "set CONTROLE_SHOTS_DIR to write the captures");
    const dir = SHOTS_DIR ?? "";
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.clock.setFixedTime(CONTROLE_NOW);
    await seedBaseBackupLocal(page);
    await openImportScreen(page);
    await importAll(page, MONTH_IMPORTS);

    await openControle(page);
    await capture(page, dir, scheme, "controle");

    await page.getByRole("navigation", { name: "Sections Contrôle" }).getByRole("link", { name: "Déclarations" }).click();
    await expect(page.getByTestId("declaration-card").first()).toBeVisible();
    await capture(page, dir, scheme, "controle-declarations");

    await declareWithReference(page);
    await capture(page, dir, scheme, "controle-declaration-saisie");

    await page.getByRole("navigation", { name: "Sections Contrôle" }).getByRole("link", { name: "Journal" }).click();
    await expect(page.getByTestId("journal-list")).toBeVisible();
    await capture(page, dir, scheme, "controle-journal");
  });
}
