import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { BUDGET_FILES, NOV_IMPORTS } from "./budget.constants";
import { budgetFixturePath } from "./budget.fixtures";
import { spaGoto } from "./budget.nav";
import { confirmImport, expectDetected, importAll, openImportScreen, pickExistingAccount, readPreview } from "./releves.import";

export async function importNovember(page: Page): Promise<void> {
  await openImportScreen(page);
  await importAll(page, [...NOV_IMPORTS]);
}

export async function importDecember(page: Page): Promise<void> {
  await spaGoto(page, "/donnees/import");
  await expect(page.getByTestId("statement-file-input")).toBeAttached();
  await page.getByTestId("statement-file-input").setInputFiles(budgetFixturePath(BUDGET_FILES.revolutDec));
  await expectDetected(page);
  await pickExistingAccount(page, "Revolut");
  const preview = await readPreview(page);
  expect(preview.added).toBe(6);
  expect(preview.duplicates).toBe(0);
  await confirmImport(page);
}
