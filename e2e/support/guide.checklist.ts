import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { GUIDE_TEXTS } from "./guide.constants";
import { checklist, checklistStep, guideCard, guideMenu, openGuideMenu } from "./guide";
import { goToPage } from "./nav";

export async function expectChecklistVisible(page: Page): Promise<void> {
  await expect(page).toHaveURL(/\/$/);
  await expect(checklist(page)).toBeVisible();
  await expect(checklist(page).getByRole("heading", { name: GUIDE_TEXTS.checklistTitle })).toBeVisible();
}

export async function hideChecklist(page: Page): Promise<void> {
  await checklist(page).getByRole("button", { name: GUIDE_TEXTS.hide, exact: true }).click();
  await expect(checklist(page)).toHaveCount(0);
}

export async function reopenFromGuideMenu(page: Page): Promise<void> {
  await openGuideMenu(page);
  await guideMenu(page).getByRole("button", { name: /^Bien démarrer/ }).click();
  await expectChecklistVisible(page);
}

export async function reopenFromSettings(page: Page): Promise<void> {
  await goToPage(page, "Réglages");
  await expect(guideCard(page)).toBeVisible();
  await guideCard(page).getByRole("button", { name: GUIDE_TEXTS.showChecklist, exact: true }).click();
  await expectChecklistVisible(page);
}

export async function skipStep(page: Page, id: string): Promise<void> {
  const row = checklistStep(page, id);
  await row.getByRole("button", { name: GUIDE_TEXTS.skip, exact: true }).click();
  await expect(row).toHaveAttribute("data-state", "skipped");
  await expect(row.getByRole("button", { name: GUIDE_TEXTS.resume, exact: true })).toBeVisible();
}
