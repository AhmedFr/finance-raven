import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { join } from "node:path";
import { CAISSES_TEXTS, ENVELOPES } from "./support/caisses.constants";
import { openCaisses, openEnvelope } from "./support/caisses.envelopes";
import { setUpScenarioCaisses } from "./support/caisses.setup";
import { waitForSheet } from "./support/caisses.proposal";
import { MONTH_IMPORTS, RECEIPT_LABEL, SHOT_VIEWPORT } from "./support/releves.constants";
import { importAll, openImportScreen } from "./support/releves.import";
import { confirmSuggestion, openTransactions } from "./support/releves.reconcile";
import { seedBaseBackupLocal } from "./support/releves.seed";

const SHOTS_DIR = process.env.CAISSES_SHOTS_DIR;
const SCHEMES = ["light", "dark"] as const;

test.describe.configure({ timeout: 300_000 });
test.use({ viewport: SHOT_VIEWPORT });

async function capture(page: Page, dir: string, scheme: string, name: string): Promise<void> {
  await page.screenshot({ path: join(dir, `${name}-${scheme}.png`), fullPage: true });
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width, `${name} ${scheme}`).toBeLessThanOrEqual(SHOT_VIEWPORT.width);
}

for (const scheme of SCHEMES) {
  test(`Caisses: captures at 360 px, ${scheme}`, async ({ page }) => {
    test.skip(!SHOTS_DIR, "set CAISSES_SHOTS_DIR to write the captures");
    const dir = SHOTS_DIR ?? "";
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await seedBaseBackupLocal(page);
    await openCaisses(page);
    await capture(page, dir, scheme, "caisses-vide");
    await openImportScreen(page);
    await importAll(page, MONTH_IMPORTS);

    await setUpScenarioCaisses(page);
    await capture(page, dir, scheme, "caisses-regle");
    await page.getByLabel(CAISSES_TEXTS.exampleField, { exact: true }).fill("3000");
    await expect(page.getByTestId("example-line").first()).toBeVisible();
    await capture(page, dir, scheme, "caisses-regle-exemple");

    await openCaisses(page);
    await expect(page.getByTestId("envelope-row").first()).toBeVisible();
    await capture(page, dir, scheme, "caisses");

    await openEnvelope(page, ENVELOPES.reserve);
    await expect(page.getByTestId("allocation-row").first()).toBeVisible();
    await capture(page, dir, scheme, "caisses-detail");

    await openTransactions(page);
    await confirmSuggestion(page, new RegExp(RECEIPT_LABEL, "i"));
    await waitForSheet(page, CAISSES_TEXTS.receiptTitle);
    await capture(page, dir, scheme, "caisses-proposition");

    await page.goto("/");
    await expect(page.getByRole("link", { name: "Voir les caisses" }).or(page.getByRole("link", { name: CAISSES_TEXTS.createButton }))).toBeVisible();
    await capture(page, dir, scheme, "accueil-caisses");

    await page.goto("/reglages");
    await expect(page.getByRole("link", { name: CAISSES_TEXTS.ruleLink, exact: true })).toBeVisible();
    await capture(page, dir, scheme, "reglages-caisses");
  });
}
