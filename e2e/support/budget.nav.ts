import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";

export async function spaGoto(page: Page, path: string): Promise<void> {
  if (!page.url().startsWith("http")) {
    await page.goto(path);
    return;
  }
  await page.evaluate((target) => {
    window.history.pushState({}, "", target);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, path);
}

export async function openBudget(page: Page, month: string): Promise<void> {
  await spaGoto(page, `/budget?mois=${month}`);
  await expect(page.getByTestId("budget-total")).toBeVisible();
}

export async function openCategories(page: Page): Promise<void> {
  await spaGoto(page, "/budget/categories");
  await expect(page.getByRole("heading", { name: "Catégories et règles", level: 1 })).toBeVisible();
}

export async function openDebts(page: Page): Promise<void> {
  await spaGoto(page, "/budget/dettes");
  await expect(page.getByRole("heading", { name: "Dettes", level: 1 })).toBeVisible();
}

export async function openExpenses(page: Page): Promise<void> {
  await spaGoto(page, "/depenses");
  await expect(page.getByRole("heading", { name: "Dépenses", level: 1 })).toBeVisible();
}

export async function expectNoOverflow(page: Page, width: number, name: string): Promise<void> {
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth, name).toBeLessThanOrEqual(width);
}
