import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { FIXED_NOW } from "./support/budget.constants";
import { goToPage } from "./support/nav";

const DESKTOP = { width: 1280, height: 900 } as const;
const PHONE = { width: 360, height: 800 } as const;

async function openPlan(page: Page): Promise<void> {
  await page.clock.setFixedTime(FIXED_NOW);
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: "Essayer avec des données de démo" }).click();
  await expect(page.getByTestId("keep-total")).toBeVisible();
  await goToPage(page, "Plan de l'année");
  await expect(page.getByRole("heading", { level: 1, name: "Plan de l'année" })).toBeVisible();
}

async function expectNoOverflow(page: Page, width: number): Promise<void> {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
}

for (const viewport of [PHONE, DESKTOP]) {
  test(`Plan: twelve months and the next year at ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openPlan(page);
    await expect(page.getByTestId(/^plan-month-\d+$/)).toHaveCount(12);
    await expect(page.getByTestId("plan-month-12")).toContainText("En cours");
    await expect(page.getByTestId("plan-month-11")).toContainText("Réel");
    await expectNoOverflow(page, viewport.width);

    await page.getByRole("combobox", { name: "Année" }).selectOption("2027");
    await expect(page.getByRole("region", { name: "Résumé 2027" })).toBeVisible();
    await expect(page.getByTestId(/^plan-month-\d+$/)).toHaveCount(12);
    await expect(page.getByTestId("plan-month-1")).toContainText("Estimé");
    await expectNoOverflow(page, viewport.width);
  });
}
