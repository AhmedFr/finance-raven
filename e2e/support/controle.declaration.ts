import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { DECLARATION_PERIOD, DECLARATION_REFERENCE, TEXTS } from "./controle.constants";

export async function declareWithReference(page: Page): Promise<void> {
  await page.getByRole("navigation", { name: TEXTS.nav }).getByRole("link", { name: TEXTS.declarationsNav }).click();
  await expect(page).toHaveURL(/\/controle\/declarations/);
  const card = page.getByRole("article", { name: `Déclaration ${DECLARATION_PERIOD}` });
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: TEXTS.declare, exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: TEXTS.reference, exact: true }).check();
  await dialog.getByLabel(TEXTS.referenceField).fill(DECLARATION_REFERENCE);
  await dialog.getByRole("button", { name: TEXTS.save, exact: true }).click();
  await expect(page.getByText(TEXTS.savedToast)).toBeVisible();
  await expect(card.getByTestId("declaration-diff")).toContainText("0,00");
  await expect(card.getByTestId("declaration-proof")).toContainText(DECLARATION_REFERENCE);
}

export async function expectInJournal(page: Page): Promise<void> {
  await page.getByRole("navigation", { name: TEXTS.nav }).getByRole("link", { name: TEXTS.journalNav }).click();
  await expect(page).toHaveURL(/\/controle\/journal/);
  await expect(page.getByTestId("journal-list").getByTestId("journal-event").filter({ hasText: "Déclaration enregistrée" }).first()).toBeVisible();
}
