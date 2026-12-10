import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { ASSET, ID, PATRIMOINE_TEXTS as T } from "./patrimoine.constants";
import { readEuros } from "./money";

export async function openAssets(page: Page): Promise<void> {
  await page.goto("/patrimoine/biens");
  await expect(page.getByRole("heading", { name: "Biens", level: 1 })).toBeVisible();
}

export async function openPatrimoine(page: Page): Promise<void> {
  await page.goto("/patrimoine");
  await expect(page.getByTestId(ID.patrimoineTotal)).toBeVisible();
}

export const assetCard = (page: Page, label: string): Locator =>
  page.getByTestId(ID.assetCard).filter({ hasText: label });

export async function addAsset(page: Page): Promise<void> {
  await page.getByRole("button", { name: T.addAsset, exact: true }).click();
  const dialog = page.getByRole("dialog", { name: T.drawerTitle });
  await dialog.getByLabel(T.nameField, { exact: true }).fill(ASSET.label);
  await dialog.getByLabel(T.kindField, { exact: true }).selectOption({ label: ASSET.kind });
  await dialog.getByLabel(T.valueField, { exact: true }).fill(String(ASSET.firstAmount));
  await dialog.getByLabel(T.valueDateField, { exact: true }).fill(ASSET.firstDate);
  await dialog.getByRole("button", { name: T.save, exact: true }).click();
  await expect(page.getByText(T.assetAdded).first()).toBeVisible();
  await expect(assetCard(page, ASSET.label)).toHaveCount(1);
}

export async function addValue(page: Page): Promise<void> {
  await assetCard(page, ASSET.label).click();
  const dialog = page.getByRole("dialog", { name: T.drawerTitle });
  await dialog.getByLabel(T.addValueDate, { exact: true }).fill(ASSET.secondDate);
  await dialog.getByLabel(T.addValueAmount, { exact: true }).fill(String(ASSET.secondAmount));
  await dialog.getByRole("button", { name: T.addValue, exact: true }).click();
  await expect(page.getByText(T.valueSaved).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
}

export async function readAssetValue(page: Page): Promise<number> {
  return readEuros(assetCard(page, ASSET.label).getByTestId(ID.assetValue));
}

export async function deleteAsset(page: Page): Promise<void> {
  await assetCard(page, ASSET.label).click();
  const dialog = page.getByRole("dialog", { name: T.drawerTitle });
  await dialog.getByRole("button", { name: T.deleteAsset, exact: true }).click();
  await expect(page.getByText(T.assetDeleted).first()).toBeVisible();
  await expect(assetCard(page, ASSET.label)).toHaveCount(0);
}
