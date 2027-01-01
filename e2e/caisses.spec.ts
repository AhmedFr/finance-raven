import { expect, test } from "@playwright/test";
import { BALANCES_AFTER_RECEIPT, CAISSES_TEXTS, ENVELOPES, RESERVE_AFTER_URSSAF } from "./support/caisses.constants";
import { expectLiveExample } from "./support/caisses.example";
import { expectEnvelopeAmounts, openCaisses } from "./support/caisses.envelopes";
import { splitReceipt, withdrawForUrssaf } from "./support/caisses.flow";
import { createDefaultCaisses, setUpScenarioCaisses } from "./support/caisses.setup";
import { MONTH_IMPORTS } from "./support/releves.constants";
import { importAll, openImportScreen } from "./support/releves.import";
import { seedBaseBackupLocal } from "./support/releves.seed";

test.describe.configure({ timeout: 240_000 });

test("Caisses: rule split of a receipt, transfers, URSSAF withdrawal and persistence", async ({ page }) => {
  await seedBaseBackupLocal(page);
  await openImportScreen(page);
  await importAll(page, MONTH_IMPORTS);

  await setUpScenarioCaisses(page);
  await openCaisses(page);
  await expectEnvelopeAmounts(page, { [ENVELOPES.reserve]: 1000, [ENVELOPES.precaution]: 0 });
  await expectLiveExample(page);

  await splitReceipt(page);
  await withdrawForUrssaf(page);

  await page.reload();
  await expectEnvelopeAmounts(page, { ...BALANCES_AFTER_RECEIPT, [ENVELOPES.reserve]: RESERVE_AFTER_URSSAF });
  await expect(page.getByTestId("pending-proposal")).toHaveCount(0);
});

test("Caisses: the suggested reserve fills the rule without saving it", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-11-15T10:00:00"));
  await seedBaseBackupLocal(page);
  await createDefaultCaisses(page);

  const card = page.getByTestId("reserve-suggestion");
  await card.getByRole("button", { name: "Appliquer" }).click();
  await expect(card.getByRole("status")).toContainText("Enregistrer la règle");
  await expect(page.getByLabel(CAISSES_TEXTS.reservePercentField, { exact: true })).not.toHaveValue("0");

  await page.reload();
  await expect(page.getByLabel(CAISSES_TEXTS.reservePercentField, { exact: true })).toHaveValue("0");
});
