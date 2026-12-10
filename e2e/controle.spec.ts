import { expect, test } from "@playwright/test";
import { BADGES_AFTER_DECLARATION, CONTROLE_NOW, EXPECTED_BADGES } from "./support/controle.constants";
import { declareWithReference, expectInJournal } from "./support/controle.declaration";
import { downloadLedgerFirstLine, expectedLedgerHeader } from "./support/controle.ledger";
import { expectBadges, openControle, openControleFromDashboard } from "./support/controle.points";
import { MONTH_IMPORTS } from "./support/releves.constants";
import { importAll, openImportScreen } from "./support/releves.import";
import { seedBaseBackupLocal } from "./support/releves.seed";

test.describe.configure({ timeout: 240_000 });

test("Contrôle: checklist statuses, ledger CSV, declaration with a reference and journal", async ({ page }) => {
  await page.clock.setFixedTime(CONTROLE_NOW);
  await seedBaseBackupLocal(page);
  await openImportScreen(page);
  await importAll(page, MONTH_IMPORTS);

  await openControleFromDashboard(page);
  await expectBadges(page, EXPECTED_BADGES);
  await expect(page.getByTestId("control-point-reconciled").getByRole("link", { name: /rapprocher/i })).toHaveAttribute("href", "/donnees/transactions");
  await expect(page.getByTestId("unreconciled-list").getByRole("listitem").first()).toBeVisible();

  expect(await downloadLedgerFirstLine(page)).toBe(expectedLedgerHeader());

  await declareWithReference(page);
  await expectInJournal(page);

  await openControle(page);
  await expectBadges(page, BADGES_AFTER_DECLARATION);
});
