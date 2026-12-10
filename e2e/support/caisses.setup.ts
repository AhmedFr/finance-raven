import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import {
  CAISSES_TEXTS,
  ENVELOPES,
  OPENING_AMOUNT,
  OPENING_DATE,
  PRECAUTION_GOAL,
  RESERVE_ACCOUNT,
  RULE_FIXED,
  RULE_RESERVE_PERCENT,
  RULE_SHARES,
} from "./caisses.constants";
import { openCaisses, openEnvelope } from "./caisses.envelopes";
import { envelopeNamed, noSettle } from "./caisses.settle";
import type { Settle } from "./caisses.settle";

export async function createDefaultCaisses(page: Page, settle: Settle = noSettle): Promise<void> {
  await openCaisses(page);
  await page.getByRole("button", { name: CAISSES_TEXTS.createButton, exact: true }).click();
  await expect(page).toHaveURL(/\/caisses\/regle/);
  await settle((c) => c.setupAt !== null);
}

async function submitEnvelopeForm(page: Page): Promise<void> {
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: CAISSES_TEXTS.save, exact: true }).click();
  await expect(dialog).toBeHidden();
}

export async function setGoal(page: Page, label: string, goal: number, settle: Settle = noSettle): Promise<void> {
  await openEnvelope(page, label);
  await page.getByRole("button", { name: CAISSES_TEXTS.edit, exact: true }).click();
  await page.getByRole("dialog").getByLabel(CAISSES_TEXTS.goalField, { exact: true }).fill(String(goal));
  await submitEnvelopeForm(page);
  await settle((c) => envelopeNamed(c, label)?.goal === goal);
}

export async function linkAccount(page: Page, label: string, account: string, settle: Settle = noSettle): Promise<void> {
  await openEnvelope(page, label);
  await page.getByRole("button", { name: CAISSES_TEXTS.edit, exact: true }).click();
  await page.getByRole("dialog").getByLabel(CAISSES_TEXTS.accountField, { exact: true }).selectOption({ label: account });
  await submitEnvelopeForm(page);
  await settle((c) => (envelopeNamed(c, label)?.accountId ?? null) !== null);
}

export async function addOpening(page: Page, label: string, amount: number, date: string, settle: Settle = noSettle): Promise<void> {
  await openEnvelope(page, label);
  await page.getByLabel(CAISSES_TEXTS.amountField, { exact: true }).fill(String(amount));
  await page.getByLabel(CAISSES_TEXTS.dateField, { exact: true }).fill(date);
  await page.getByLabel(CAISSES_TEXTS.typeField, { exact: true }).selectOption({ label: CAISSES_TEXTS.openingType });
  await page.getByRole("button", { name: CAISSES_TEXTS.addMovement, exact: true }).click();
  await expect(page.getByTestId("allocation-row")).toHaveCount(1);
  await settle((c) => c.allocations.some((a) => a.origin === "opening"));
}

export async function fillRule(page: Page, settle: Settle = noSettle): Promise<void> {
  await page.goto("/caisses/regle");
  await expect(page.getByRole("heading", { name: CAISSES_TEXTS.ruleLink, level: 1 })).toBeVisible();
  await page.getByLabel(CAISSES_TEXTS.reservePercentField, { exact: true }).fill(String(RULE_RESERVE_PERCENT));
  await page.getByLabel(CAISSES_TEXTS.fixedField, { exact: true }).fill(String(RULE_FIXED));
  for (const share of RULE_SHARES) {
    await page.getByLabel(CAISSES_TEXTS.sharePercentFor(share.label), { exact: true }).fill(String(share.percent));
  }
  await page.getByRole("button", { name: CAISSES_TEXTS.saveRule, exact: true }).click();
  await expect(page.getByText(CAISSES_TEXTS.ruleSaved).first()).toBeVisible();
  await settle((c) => c.rule.steps.some((step) => step.kind === "percent_of_gross" && step.percent === RULE_RESERVE_PERCENT));
}

export async function setUpScenarioCaisses(page: Page, settle: Settle = noSettle): Promise<void> {
  await createDefaultCaisses(page, settle);
  await setGoal(page, ENVELOPES.precaution, PRECAUTION_GOAL, settle);
  await linkAccount(page, ENVELOPES.reserve, RESERVE_ACCOUNT, settle);
  await addOpening(page, ENVELOPES.reserve, OPENING_AMOUNT, OPENING_DATE, settle);
  await fillRule(page, settle);
}
