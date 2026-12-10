import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { RELEVES_TEXTS } from "./constants";
import { importBackupFile } from "./helpers/importBackup";
import { ensureSession, waitForReady } from "./helpers/instanceSession";
import { BALANCES_AFTER_RECEIPT, ENVELOPES, RESERVE_AFTER_URSSAF } from "../e2e/support/caisses.constants";
import { expectEnvelopeAmounts } from "../e2e/support/caisses.envelopes";
import { splitReceipt, withdrawForUrssaf } from "../e2e/support/caisses.flow";
import { setUpScenarioCaisses } from "../e2e/support/caisses.setup";
import type { ServerCaisses, Settle } from "../e2e/support/caisses.settle";
import { FILES, MONTH_IMPORTS } from "../e2e/support/releves.constants";
import { fixturePath } from "../e2e/support/releves.fixtures";
import { importAll, openImportScreen } from "../e2e/support/releves.import";

test.describe.configure({ timeout: 300_000 });

async function readServerCaisses(page: Page): Promise<ServerCaisses | null> {
  const response = await page.request.get(RELEVES_TEXTS.stateApi);
  expect(response.ok()).toBe(true);
  const state = (await response.json()) as { data: { caisses?: ServerCaisses } | null };
  return state.data?.caisses ?? null;
}

const settleFor = (page: Page): Settle => async (check) => {
  await expect
    .poll(async () => {
      const caisses = await readServerCaisses(page);
      return caisses !== null && check(caisses);
    }, { timeout: 15_000 })
    .toBe(true);
};

async function serverBalances(page: Page): Promise<Record<string, number>> {
  const caisses = await readServerCaisses(page);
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

  const settle = settleFor(page);
  await setUpScenarioCaisses(page, settle);
  await splitReceipt(page, settle);
  await expect
    .poll(() => serverBalances(page), { timeout: 15_000 })
    .toMatchObject({ ...BALANCES_AFTER_RECEIPT, [ENVELOPES.reserve]: 1750 });

  await withdrawForUrssaf(page, settle);
  await expect
    .poll(() => serverBalances(page), { timeout: 15_000 })
    .toMatchObject({ ...BALANCES_AFTER_RECEIPT, [ENVELOPES.reserve]: RESERVE_AFTER_URSSAF });

  await page.reload();
  await waitForReady(page);
  await expectEnvelopeAmounts(page, { ...BALANCES_AFTER_RECEIPT, [ENVELOPES.reserve]: RESERVE_AFTER_URSSAF });
});
