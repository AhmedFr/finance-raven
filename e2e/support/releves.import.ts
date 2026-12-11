import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { fixturePath } from "./releves.fixtures";
import { readCount, readOptionalCount } from "./releves.counts";
import { goToPage } from "./nav";
import { TEXTS } from "./releves.constants";
import type { MonthImport } from "./releves.constants";

export interface PreviewCounts {
  added: number;
  duplicates: number;
  transfers: number;
}

export async function openImportScreen(page: Page): Promise<void> {
  await goToPage(page, TEXTS.settingsLink);
  await expect(page.getByText(TEXTS.dataCard, { exact: true }).first()).toBeVisible();
  await page.getByRole("link", { name: TEXTS.importLink, exact: true }).click();
  await expect(page).toHaveURL(/\/donnees\/import/);
  await expect(page.getByTestId("statement-file-input")).toBeAttached();
}

export async function chooseFile(page: Page, file: string): Promise<void> {
  await page.getByTestId("statement-file-input").setInputFiles(fixturePath(file));
}

export async function chooseFiles(page: Page, files: string[]): Promise<void> {
  await page.getByTestId("statement-file-input").setInputFiles(files.map(fixturePath));
}

export async function expectDetected(page: Page, verified = false): Promise<void> {
  await expect(page.getByTestId("reader-detected")).toBeVisible();
  if (verified) await expect(page.getByTestId("reader-unverified")).toBeHidden();
  else await expect(page.getByTestId("reader-unverified")).toContainText(TEXTS.toConfirm);
}

export async function fillNewAccount(page: Page, name: string, scope: "Pro" | "Perso"): Promise<void> {
  const nameField = page.getByLabel(TEXTS.accountName);
  await expect(nameField).toBeVisible();
  await nameField.fill(name);
  await page.getByLabel(TEXTS.usage).selectOption({ label: scope });
}

export async function pickExistingAccount(page: Page, name: string): Promise<void> {
  const select = page.getByTestId("import-account");
  await expect(select).toBeVisible();
  const value = await select.locator("option", { hasText: name }).first().getAttribute("value");
  if (value === null) throw new Error(`No account option "${name}"`);
  await select.selectOption(value);
}

export async function readPreview(page: Page): Promise<PreviewCounts> {
  await expect(page.getByTestId("import-preview")).toBeVisible();
  return {
    added: await readCount(page.getByTestId("preview-new")),
    duplicates: await readOptionalCount(page.getByTestId("preview-duplicates")),
    transfers: await readOptionalCount(page.getByTestId("preview-transfers")),
  };
}

export async function confirmImport(page: Page): Promise<void> {
  await page.getByRole("button", { name: TEXTS.confirmImport, exact: true }).click();
  await expect(page.getByTestId("import-summary")).toBeVisible();
}

export async function importNewAccount(page: Page, item: MonthImport): Promise<PreviewCounts> {
  await chooseFile(page, item.file);
  await expectDetected(page, item.verified ?? false);
  await fillNewAccount(page, item.accountName, item.scope);
  const preview = await readPreview(page);
  await confirmImport(page);
  return preview;
}

export async function importAnother(page: Page): Promise<void> {
  await page.getByRole("button", { name: TEXTS.importAnother, exact: true }).click();
  await expect(page.getByTestId("statement-file-input")).toBeAttached();
}

export async function importAll(page: Page, items: MonthImport[]): Promise<Record<string, PreviewCounts>> {
  const previews: Record<string, PreviewCounts> = {};
  for (const [index, item] of items.entries()) {
    if (index > 0) await importAnother(page);
    previews[item.accountName] = await importNewAccount(page, item);
  }
  return previews;
}
