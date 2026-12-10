import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { ID } from "./patrimoine.constants";
import { readEuros, toCents } from "./money";

export interface NetWorthFigures {
  accounts: number;
  assets: number;
  debts: number;
  taxes: number;
  total: number;
}

export async function openDashboard(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.getByTestId(ID.dashboardNetWorth)).toBeVisible();
  await expect(page.getByTestId(ID.total)).toBeVisible();
}

export async function readNetWorthFigures(page: Page): Promise<NetWorthFigures> {
  const tile = page.getByTestId(ID.dashboardNetWorth);
  return {
    accounts: await readEuros(tile.getByTestId(ID.accounts)),
    assets: await readEuros(tile.getByTestId(ID.assets)),
    debts: Math.abs(await readEuros(tile.getByTestId(ID.debts))),
    taxes: Math.abs(await readEuros(tile.getByTestId(ID.taxes))),
    total: await readEuros(tile.getByTestId(ID.total)),
  };
}

export const expectedTotalCents = (f: NetWorthFigures): number =>
  toCents(f.accounts) + toCents(f.assets) - toCents(f.debts) - toCents(f.taxes);
