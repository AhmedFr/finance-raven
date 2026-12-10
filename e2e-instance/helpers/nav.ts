import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

export const MAIN_NAV = "Navigation principale";
export const SHEET_NAME = "Toutes les pages";
export const MORE_BUTTON = "Plus";

export const mainNav = (page: Page) => page.getByRole("navigation", { name: MAIN_NAV });

export const sheet = (page: Page) => page.getByRole("dialog", { name: SHEET_NAME });

export async function expectNavReady(page: Page): Promise<void> {
  await expect(mainNav(page)).toBeVisible();
}

export async function openSheet(page: Page): Promise<void> {
  await mainNav(page).getByRole("button", { name: MORE_BUTTON, exact: true }).click();
  await expect(sheet(page)).toBeVisible();
}

export async function goToPage(page: Page, name: string): Promise<void> {
  await expectNavReady(page);
  const direct = mainNav(page).getByRole("link", { name, exact: true });
  if ((await direct.count()) > 0 && (await direct.first().isVisible())) {
    await direct.first().click();
    return;
  }
  await openSheet(page);
  await sheet(page).getByRole("link", { name, exact: true }).click();
  await expect(sheet(page)).toBeHidden();
}
