import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { join } from "node:path";
import { BUDGET_TEXTS, CASINO, DEC, FIXED_NOW, NOV, SHOT_VIEWPORT } from "./support/budget.constants";
import { runBudgetFlow } from "./support/budget.flow";
import { expectNoOverflow, openBudget, openCategories, openDebts } from "./support/budget.nav";
import { openTransactions } from "./support/releves.reconcile";
import { seedBaseBackupLocal } from "./support/releves.seed";

const SHOTS_DIR = process.env.BUDGET_SHOTS_DIR;
const SCHEMES = ["light", "dark"] as const;

test.describe.configure({ timeout: 300_000 });
test.use({ viewport: SHOT_VIEWPORT });

async function capture(page: Page, dir: string, scheme: string, name: string): Promise<void> {
  await page.screenshot({ path: join(dir, `${name}-${scheme}.png`), fullPage: true });
  await expectNoOverflow(page, SHOT_VIEWPORT.width, `${name} ${scheme}`);
}

for (const scheme of SCHEMES) {
  test(`Budget: captures at 360 px, ${scheme}`, async ({ page }) => {
    test.skip(!SHOTS_DIR, "set BUDGET_SHOTS_DIR to write the captures");
    const dir = SHOTS_DIR ?? "";
    await page.clock.setFixedTime(FIXED_NOW);
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await seedBaseBackupLocal(page);
    await capture(page, dir, scheme, "accueil-carte-budget-vide");
    await runBudgetFlow(page);

    await openBudget(page, NOV);
    await expect(page.getByTestId("uncategorized-queue")).toBeVisible();
    await capture(page, dir, scheme, "budget-novembre-a-classer");

    await openBudget(page, DEC);
    await expect(page.getByTestId("budget-line").first()).toBeVisible();
    await capture(page, dir, scheme, "budget-decembre");

    await openCategories(page);
    await expect(page.getByTestId("category-row").first()).toBeVisible();
    await expect(page.getByTestId("rule-row").first()).toBeVisible();
    await capture(page, dir, scheme, "budget-categories");

    await openDebts(page);
    await expect(page.getByTestId("debt-card")).toHaveCount(1);
    await capture(page, dir, scheme, "budget-dettes");

    await page.goto("/");
    await expect(page.getByRole("region", { name: "Budget" })).toBeVisible();
    await capture(page, dir, scheme, "accueil-carte-budget");

    await page.goto("/reglages");
    await expect(page.getByRole("main").getByRole("link", { name: "Dettes" })).toBeVisible();
    await capture(page, dir, scheme, "reglages-budget");

    await openTransactions(page);
    await page.getByRole("button", { name: BUDGET_TEXTS.transactionRow(CASINO.label) }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await capture(page, dir, scheme, "transaction-feuille");
  });
}
