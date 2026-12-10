import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { RELEVES_TEXTS } from "./constants";
import { importBackupFile } from "./helpers/importBackup";
import { ensureSession, waitForReady } from "./helpers/instanceSession";
import { FILES, IMPORT_BUDGET_MS, MONTH_IMPORTS, OVERLAP_NEW_ROWS, RECEIPT_LABEL } from "../e2e/support/releves.constants";
import { csvDataRows, fixtureBytes, fixturePath } from "../e2e/support/releves.fixtures";
import { chooseFile, confirmImport, expectDetected, importAll, importAnother, openImportScreen, pickExistingAccount, readPreview } from "../e2e/support/releves.import";
import { confirmSuggestion, expectReceiptReceived, expectTransferRows, expectUrssafPaid, openTransactions, transactionCount } from "../e2e/support/releves.reconcile";

test.describe.configure({ timeout: 240_000 });

interface StatementRow {
  id: string;
  fileName: string;
  hasFile: boolean;
}

async function listStatements(page: Page): Promise<StatementRow[]> {
  const response = await page.request.get(RELEVES_TEXTS.statementsApi);
  expect(response.ok()).toBe(true);
  return ((await response.json()) as { statements: StatementRow[] }).statements;
}

interface ServerState {
  data: { entries: Array<{ label: string; status: string }>; paid: { urssaf: Record<string, boolean> } } | null;
}

async function serverReceiptAndUrssafSaved(page: Page): Promise<boolean> {
  const state = (await (await page.request.get(RELEVES_TEXTS.stateApi)).json()) as ServerState;
  const receipt = state.data?.entries.find((entry) => entry.label === RECEIPT_LABEL);
  return receipt?.status === "recu" && state.data?.paid.urssaf[RELEVES_TEXTS.octoberPeriodKey] === true;
}

async function serverLinksSaved(page: Page): Promise<boolean> {
  const response = await page.request.get(RELEVES_TEXTS.transactionsApi);
  const { transactions } = (await response.json()) as { transactions: Array<{ entryId: string | null; taxPaymentRef: string | null }> };
  return transactions.some((t) => t.entryId !== null) && transactions.some((t) => t.taxPaymentRef === `urssaf:${RELEVES_TEXTS.octoberPeriodKey}`);
}

test("Relevés on an instance: four statements, overlap, reconciliation and stored original files", async ({ page }) => {
  await ensureSession(page);
  await importBackupFile(page, fixturePath(FILES.baseBackup));
  await page.goto("/");
  await waitForReady(page);
  await expect.poll(async () => (await listStatements(page)).length).toBe(0);

  await openImportScreen(page);
  const startedAt = Date.now();
  const previews = await importAll(page, MONTH_IMPORTS);
  expect(Date.now() - startedAt).toBeLessThan(IMPORT_BUDGET_MS);
  expect(previews["LCL"].transfers).toBe(1);

  const baseRows = MONTH_IMPORTS.reduce((sum, item) => sum + csvDataRows(item.file), 0);
  const duplicateRows = csvDataRows(FILES.revolutOverlap) - OVERLAP_NEW_ROWS;

  await importAnother(page);
  await chooseFile(page, FILES.revolutOverlap);
  await expectDetected(page);
  await pickExistingAccount(page, "Revolut");
  const overlap = await readPreview(page);
  expect(overlap.added).toBe(OVERLAP_NEW_ROWS);
  expect(overlap.duplicates).toBe(duplicateRows);
  await confirmImport(page);

  const expectedTotal = baseRows + OVERLAP_NEW_ROWS;
  await openTransactions(page);
  await expect.poll(() => transactionCount(page)).toBe(expectedTotal);
  await expectTransferRows(page);
  await confirmSuggestion(page, new RegExp(RECEIPT_LABEL, "i"));
  await confirmSuggestion(page, /URSSAF/i);
  await expect.poll(() => serverReceiptAndUrssafSaved(page), { timeout: 15_000 }).toBe(true);
  await expect.poll(() => serverLinksSaved(page), { timeout: 15_000 }).toBe(true);
  await expectReceiptReceived(page);
  await expectUrssafPaid(page, true);

  await page.reload();
  await waitForReady(page);
  await openTransactions(page);
  await expect.poll(() => transactionCount(page)).toBe(expectedTotal);

  const statements = await listStatements(page);
  expect(statements).toHaveLength(MONTH_IMPORTS.length + 1);
  for (const statement of statements) {
    expect(statement.hasFile, statement.fileName).toBe(true);
    const response = await page.request.get(RELEVES_TEXTS.statementFileApi(statement.id));
    expect(response.ok()).toBe(true);
    expect(Buffer.from(await response.body()).equals(fixtureBytes(statement.fileName)), statement.fileName).toBe(true);
  }
});
