import { expect, test } from "@playwright/test";
import { FIXED_NOW } from "./support/budget.constants";
import { goToPage } from "./support/nav";
import { expectFlowPersisted, runBudgetFlow } from "./support/budget.flow";
import { seedBaseBackupLocal } from "./support/releves.seed";

test.describe.configure({ timeout: 240_000 });

test("Budget: rules from the sheet and the queue, target, December figures, Spotify link, debt repayment", async ({ page }) => {
  await page.clock.setFixedTime(FIXED_NOW);
  await seedBaseBackupLocal(page);
  await runBudgetFlow(page);
  await page.reload();
  await expectFlowPersisted(page);
});

test("Budget: the three screens are reachable from Accueil and Réglages", async ({ page }) => {
  await page.clock.setFixedTime(FIXED_NOW);
  await seedBaseBackupLocal(page);
  await page.getByRole("link", { name: "Voir le budget" }).first().click();
  await expect(page).toHaveURL(/\/budget/);
  await goToPage(page, "Réglages");
  await page.getByRole("main").getByRole("link", { name: "Catégories et règles" }).click();
  await expect(page).toHaveURL(/\/budget\/categories/);
  await page.getByRole("navigation", { name: "Sections Budget" }).getByRole("link", { name: "Dettes" }).click();
  await expect(page).toHaveURL(/\/budget\/dettes/);
  await expect(page.getByText("Aucune dette enregistrée.")).toBeVisible();
});
