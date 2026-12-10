import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { BUDGET_TEXTS, DEBT, SUBSCRIPTION } from "./budget.constants";
import { eurRe } from "./budget.amounts";
import { openDebts, openExpenses } from "./budget.nav";

export async function addSubscription(page: Page): Promise<void> {
  await openExpenses(page);
  await page.getByRole("button", { name: BUDGET_TEXTS.addSubscription }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Nom de l'abonnement").fill(SUBSCRIPTION.label);
  await dialog.getByLabel("Usage").selectOption({ label: "Perso" });
  await dialog.getByLabel("Montant").fill(SUBSCRIPTION.amount);
  await dialog.getByLabel("Période").selectOption({ label: "Par mois" });
  await dialog.getByLabel("Date de début").fill(SUBSCRIPTION.start);
  await dialog.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByTestId("subscription-row").filter({ hasText: SUBSCRIPTION.label })).toHaveCount(1);
}

export async function confirmSubscriptionLink(page: Page): Promise<void> {
  const card = page.getByTestId("expense-link-suggestion").filter({ hasText: SUBSCRIPTION.label });
  await expect(card).toHaveCount(1);
  await card.getByRole("button", { name: BUDGET_TEXTS.confirm }).click();
  await expect(page.getByText(BUDGET_TEXTS.linkToast).first()).toBeVisible();
  await expect(card).toHaveCount(0);
}

export async function expectSubscriptionPaid(page: Page): Promise<void> {
  await openExpenses(page);
  const row = page.getByTestId("subscription-row").filter({ hasText: SUBSCRIPTION.label });
  await expect(row.getByTestId("subscription-paid")).toContainText(BUDGET_TEXTS.paidThisMonth);
}

export async function addDebt(page: Page): Promise<void> {
  await openDebts(page);
  await page.getByRole("button", { name: BUDGET_TEXTS.addDebt }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Créancier").fill(DEBT.creditor);
  await dialog.getByLabel("Montant (€)").fill(String(DEBT.amount));
  await dialog.getByLabel("Date de début").fill(DEBT.start);
  await dialog.getByRole("checkbox", { name: "Échéancier mensuel" }).check();
  await dialog.getByLabel("Mensualité (€)").fill(DEBT.monthly);
  await dialog.getByLabel("Première échéance").fill(DEBT.firstDue);
  await dialog.getByRole("button", { name: BUDGET_TEXTS.save, exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(debtCard(page)).toHaveCount(1);
}

export const debtCard = (page: Page) => page.locator(`[data-testid="debt-card"][aria-label="${DEBT.creditor}"]`);

export async function confirmRepayment(page: Page): Promise<void> {
  const suggestion = debtCard(page).getByTestId("repayment-suggestion").filter({ hasText: DEBT.repaymentLabel });
  await expect(suggestion).toHaveCount(1);
  await suggestion.getByRole("button", { name: BUDGET_TEXTS.confirm }).click();
  await expect(page.getByText(BUDGET_TEXTS.repaymentToast).first()).toBeVisible();
}

export async function expectDebtRemaining(page: Page): Promise<void> {
  await expect(debtCard(page).getByTestId("debt-remaining")).toContainText(eurRe(DEBT.remainingAfter));
}
