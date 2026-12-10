import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { RELEVES_TEXTS } from "./constants";
import { importBackupFile } from "./helpers/importBackup";
import { ensureSession, waitForReady } from "./helpers/instanceSession";
import { BALANCES_AFTER_RECEIPT, ENVELOPES, RESERVE_AFTER_URSSAF } from "../e2e/support/caisses.constants";
import { expectEnvelopeAmounts } from "../e2e/support/caisses.envelopes";
import { splitReceipt, withdrawForUrssaf } from "../e2e/support/caisses.flow";
import { setUpScenarioCaisses } from "../e2e/support/caisses.setup";
import { FILES, MONTH_IMPORTS } from "../e2e/support/releves.constants";
import { fixturePath } from "../e2e/support/releves.fixtures";
import { importAll, openImportScreen } from "../e2e/support/releves.import";

test.describe.configure({ timeout: 300_000 });

interface ServerCaisses {
  envelopes: Array<{ id: string; label: string }>;
  allocations: Array<{ envelopeId: string; amount: number; origin: string }>;
}

async function serverBalances(page: Page): Promise<Record<string, number>> {
  const response = await page.request.get(RELEVES_TEXTS.stateApi);
  expect(response.ok()).toBe(true);
  const state = (await response.json()) as { data: { caisses?: ServerCaisses } | null };
  const caisses = state.data?.caisses;
  const result: Record<string, number> = {};
  for (const envelope of caisses?.envelopes ?? []) {
    const cents = (caisses?.allocations ?? [])
      .filter((a) => a.envelopeId === envelope.id)
      .reduce((sum, a) => sum + Math.round(a.amount * 100), 0);
    result[envelope.label] = cents / 100;
  }
  return result;
}

test("Caisses on an instance: split, withdrawal and allocations stored in the state document", async ({ page }) => {
  await ensureSession(page);
  await importBackupFile(page, fixturePath(FILES.baseBackup));
  await page.goto("/");
  await waitForReady(page);

  await openImportScreen(page);
  await importAll(page, MONTH_IMPORTS);

  await setUpScenarioCaisses(page);
  await splitReceipt(page);
  await expect
    .poll(() => serverBalances(page), { timeout: 15_000 })
    .toMatchObject({ ...BALANCES_AFTER_RECEIPT, [ENVELOPES.reserve]: 1750 });

  await withdrawForUrssaf(page);
  await expect
    .poll(() => serverBalances(page), { timeout: 15_000 })
    .toMatchObject({ ...BALANCES_AFTER_RECEIPT, [ENVELOPES.reserve]: RESERVE_AFTER_URSSAF });

  await page.reload();
  await waitForReady(page);
  await expectEnvelopeAmounts(page, { ...BALANCES_AFTER_RECEIPT, [ENVELOPES.reserve]: RESERVE_AFTER_URSSAF });
});
