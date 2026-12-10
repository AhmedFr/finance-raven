import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { join } from "node:path";
import { FILES, MONTH_IMPORTS, SHOT_VIEWPORT } from "./support/releves.constants";
import { chooseFile, expectDetected, importAll, importAnother, openImportScreen, pickExistingAccount, readPreview } from "./support/releves.import";
import { openTransactions } from "./support/releves.reconcile";
import { seedBaseBackupLocal } from "./support/releves.seed";

const SHOTS_DIR = process.env.RELEVES_SHOTS_DIR;
const SCHEMES = ["light", "dark"] as const;

test.describe.configure({ timeout: 240_000 });
test.use({ viewport: SHOT_VIEWPORT });

async function capture(page: Page, dir: string, scheme: string, name: string): Promise<void> {
  await page.screenshot({ path: join(dir, `${name}-${scheme}.png`), fullPage: true });
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width, `${name} ${scheme}`).toBeLessThanOrEqual(SHOT_VIEWPORT.width);
}

for (const scheme of SCHEMES) {
  test(`Relevés: captures at 360 px, ${scheme}`, async ({ page }) => {
    test.skip(!SHOTS_DIR, "set RELEVES_SHOTS_DIR to write the captures");
    const dir = SHOTS_DIR ?? "";
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await seedBaseBackupLocal(page);
    await openImportScreen(page);
    await capture(page, dir, scheme, "donnees-import-vide");
    await importAll(page, MONTH_IMPORTS);

    await importAnother(page);
    await chooseFile(page, FILES.revolutOverlap);
    await expectDetected(page);
    await capture(page, dir, scheme, "donnees-import-detection");
    await pickExistingAccount(page, "Revolut");
    await readPreview(page);
    await capture(page, dir, scheme, "donnees-import-apercu");

    await page.goto("/donnees/comptes");
    await expect(page.getByTestId("account-row")).toHaveCount(MONTH_IMPORTS.length);
    await capture(page, dir, scheme, "donnees-comptes");

    await openTransactions(page);
    await expect(page.getByTestId("transaction-row").first()).toBeVisible();
    await capture(page, dir, scheme, "donnees-transactions");

    await page.goto("/reglages");
    await expect(page.getByRole("link", { name: "Importer un relevé", exact: true })).toBeVisible();
    await capture(page, dir, scheme, "reglages-donnees");
  });
}
