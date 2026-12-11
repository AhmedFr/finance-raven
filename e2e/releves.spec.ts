import { expect, test } from "@playwright/test";
import { FILES, IMPORT_BUDGET_MS, MONTH_IMPORTS, OVERLAP_NEW_ROWS, RECEIPT_LABEL, TEXTS, UNKNOWN_BANK } from "./support/releves.constants";
import { csvDataRows } from "./support/releves.fixtures";
import { chooseFile, chooseFiles, confirmImport, expectDetected, fillNewAccount, importAll, importAnother, openImportScreen, pickExistingAccount, readPreview } from "./support/releves.import";
import { confirmSuggestion, expectReceiptReceived, expectTransferRows, expectUrssafPaid, openTransactions, transactionCount } from "./support/releves.reconcile";
import { seedBaseBackupLocal } from "./support/releves.seed";
import { fillMapping } from "./support/releves.mapping";

test.describe.configure({ timeout: 180_000 });

test("Relevés: four statements of one month, overlap, transfers, receipt and URSSAF reconciliation", async ({ page }) => {
  await seedBaseBackupLocal(page);
  await openImportScreen(page);

  const startedAt = Date.now();
  const previews = await importAll(page, MONTH_IMPORTS);
  const elapsed = Date.now() - startedAt;
  expect(elapsed).toBeLessThan(IMPORT_BUDGET_MS);
  expect(previews["LCL"].transfers).toBe(1);

  const baseRows = MONTH_IMPORTS.reduce((sum, item) => sum + csvDataRows(item.file), 0);
  const overlapRows = csvDataRows(FILES.revolutOverlap);
  const duplicateRows = overlapRows - OVERLAP_NEW_ROWS;

  await importAnother(page);
  await chooseFile(page, FILES.revolutOverlap);
  await expectDetected(page);
  await pickExistingAccount(page, "Revolut");
  const overlap = await readPreview(page);
  expect(overlap.added).toBe(OVERLAP_NEW_ROWS);
  expect(overlap.duplicates).toBe(duplicateRows);
  await confirmImport(page);
  await expect(page.getByTestId("import-summary")).toContainText(String(OVERLAP_NEW_ROWS));

  const expectedTotal = baseRows + OVERLAP_NEW_ROWS;
  await openTransactions(page);
  await expect.poll(() => transactionCount(page)).toBe(expectedTotal);

  await expectTransferRows(page);

  await expect(page.getByRole("heading", { name: TEXTS.suggestionsHeading })).toBeVisible();
  await confirmSuggestion(page, new RegExp(RECEIPT_LABEL, "i"));
  await confirmSuggestion(page, /URSSAF/i);

  await expectReceiptReceived(page);
  await expectUrssafPaid(page, true);

  await page.reload();
  await openTransactions(page);
  await expect.poll(() => transactionCount(page)).toBe(expectedTotal);
});

test("Relevés: unknown format opens the column mapping, then the saved mapping is reused", async ({ page }) => {
  await seedBaseBackupLocal(page);
  await openImportScreen(page);
  const rows = csvDataRows(FILES.unknown);

  await chooseFile(page, FILES.unknown);
  await expect(page.getByRole("heading", { name: TEXTS.unknownFormat })).toBeVisible();
  await fillMapping(page);
  await page.getByRole("button", { name: TEXTS.readFile, exact: true }).click();
  await expect(page.getByTestId("column-mapping")).toBeHidden();
  await fillNewAccount(page, `${UNKNOWN_BANK} EUR`, "Perso");
  const first = await readPreview(page);
  expect(first.added).toBe(rows);
  await confirmImport(page);

  await importAnother(page);
  await chooseFile(page, FILES.unknown);
  await expect(page.getByTestId("reader-detected")).toBeVisible();
  await expect(page.getByTestId("column-mapping")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: TEXTS.unknownFormat })).toHaveCount(0);
  await pickExistingAccount(page, UNKNOWN_BANK);
  const again = await readPreview(page);
  expect(again.added).toBe(0);
  expect(again.duplicates).toBe(rows);

  await openTransactions(page);
  await expect.poll(() => transactionCount(page)).toBe(rows);
});

test("Relevés: bulk import of multiple LCL PDF statements into one account", async ({ page }) => {
  await seedBaseBackupLocal(page);
  await openImportScreen(page);

  await chooseFiles(page, [FILES.lclPdfNov, FILES.lclPdfOct]);
  await expect(page.getByTestId("bulk-files-list")).toContainText("2 relevés prêts à importer");
  await expect(page.getByTestId("import-account")).toHaveCount(1);
  await fillNewAccount(page, "LCL Perso", "Perso");
  const preview = await readPreview(page);
  expect(preview.added).toBe(4);
  expect(preview.duplicates).toBe(0);

  await page.getByRole("button", { name: "Confirmer l'import (2 relevés)", exact: true }).click();
  await expect(page.getByTestId("import-summary")).toContainText("2 relevés importés");
  await expect(page.getByTestId("import-summary")).toContainText("4 transactions ajoutées");

  await openTransactions(page);
  await expect.poll(() => transactionCount(page)).toBe(4);
  await expect(page.getByText("CB BOULANGERIE CENTRE 07/10/26")).toBeVisible();
  await expect(page.getByText("VIR INST CLIENT EXEMPLE - Virement mensuel")).toBeVisible();
});

test("Relevés: Indy monthly statement CSV with metadata preamble and split debit/credit columns", async ({ page }) => {
  await seedBaseBackupLocal(page);
  await openImportScreen(page);

  await chooseFile(page, FILES.indyStatement);
  await expectDetected(page, true);
  await expect(page.getByTestId("reader-detected")).toContainText("Indy");
  const preview = await readPreview(page);
  expect(preview.added).toBe(3);
  await expect(page.getByTestId("import-preview")).toContainText("1 650,25 €");
  await confirmImport(page);
  await expect(page.getByTestId("import-summary")).toContainText("3 transactions ajoutées");
});

test("Relevés: Trade Republic PDF statement import", async ({ page }) => {
  await seedBaseBackupLocal(page);
  await openImportScreen(page);

  await chooseFile(page, FILES.tradeRepublicPdf);
  await expectDetected(page, true);
  await expect(page.getByTestId("reader-detected")).toContainText("Trade Republic");
  const preview = await readPreview(page);
  expect(preview.added).toBe(2);
  await expect(page.getByTestId("import-preview")).toContainText("250,00 €");
  await confirmImport(page);
  await expect(page.getByTestId("import-summary")).toContainText("2 transactions ajoutées");
});
