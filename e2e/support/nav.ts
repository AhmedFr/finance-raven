import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

export const MAIN_NAV = "Navigation principale";
export const SHEET_NAME = "Toutes les pages";
export const MORE_BUTTON = "Plus";
export const COLLAPSE_LABEL = "Replier la navigation";
export const EXPAND_LABEL = "Déplier la navigation";

export const mainNav = (page: Page) => page.getByRole("navigation", { name: MAIN_NAV });

export const sidebar = mainNav;

export const sheet = (page: Page) => page.getByRole("dialog", { name: SHEET_NAME });

export const sidebarTrigger = (page: Page, label: string = COLLAPSE_LABEL): Locator =>
  mainNav(page).getByRole("button", { name: label, exact: true }).first();

export async function isCollapsed(page: Page): Promise<boolean> {
  return (await mainNav(page).getAttribute("data-collapsed")) === "true";
}

async function isSidebar(page: Page): Promise<boolean> {
  return (await mainNav(page).getAttribute("data-collapsed")) !== null;
}

export async function waitForSidebarWidth(page: Page, collapsed: boolean): Promise<void> {
  await expect(mainNav(page)).toHaveAttribute("data-collapsed", String(collapsed));
  await expect
    .poll(async () => (await mainNav(page).boundingBox())?.width ?? 0)
    [collapsed ? "toBeLessThan" : "toBeGreaterThan"](collapsed ? 60 : 200);
}

export async function expectNavReady(page: Page): Promise<void> {
  await expect(mainNav(page)).toBeVisible();
}

export async function expandSidebar(page: Page): Promise<void> {
  if (!(await isCollapsed(page))) return;
  await sidebarTrigger(page, EXPAND_LABEL).click();
  await waitForSidebarWidth(page, false);
}

export async function collapseSidebar(page: Page): Promise<void> {
  if (await isCollapsed(page)) return;
  await sidebarTrigger(page, COLLAPSE_LABEL).click();
  await waitForSidebarWidth(page, true);
}

export async function openSheet(page: Page): Promise<void> {
  await mainNav(page).getByRole("button", { name: MORE_BUTTON, exact: true }).click();
  await expect(sheet(page)).toBeVisible();
}

async function openClosedToggles(page: Page, link: Locator): Promise<void> {
  const closed = mainNav(page).locator('button[aria-expanded="false"]');
  for (let guard = 0; guard < 12; guard++) {
    if ((await link.count()) > 0 && (await link.first().isVisible())) return;
    if ((await closed.count()) === 0) return;
    await closed.first().click();
  }
}

async function goToPageOnDesktop(page: Page, name: string): Promise<void> {
  await expandSidebar(page);
  const link = mainNav(page).getByRole("link", { name, exact: true });
  await openClosedToggles(page, link);
  await link.first().click();
}

export async function goToPage(page: Page, name: string): Promise<void> {
  await expectNavReady(page);
  if (await isSidebar(page)) {
    await goToPageOnDesktop(page, name);
    return;
  }
  const direct = mainNav(page).getByRole("link", { name, exact: true });
  if ((await direct.count()) > 0 && (await direct.first().isVisible())) {
    await direct.first().click();
    return;
  }
  await openSheet(page);
  await sheet(page).getByRole("link", { name, exact: true }).click();
  await expect(sheet(page)).toBeHidden();
}
