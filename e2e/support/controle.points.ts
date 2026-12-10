import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { goToPage } from "./nav";
import { POINT_IDS, TEXTS } from "./controle.constants";
import type { PointId } from "./controle.constants";

export async function openControleFromDashboard(page: Page): Promise<void> {
  await page.goto("/");
  const checks = page.getByRole("region", { name: TEXTS.dashboardChecks, exact: true });
  await expect(checks.getByText(TEXTS.dashboardTodo)).toBeVisible();
  await goToPage(page, TEXTS.heading);
  await expectControleReady(page);
}

export async function openControle(page: Page): Promise<void> {
  await page.goto("/controle");
  await expectControleReady(page);
}

async function expectControleReady(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { name: TEXTS.heading, level: 1 })).toBeVisible();
  await expect(page.getByRole("navigation", { name: TEXTS.nav })).toBeVisible();
  await expect(page.getByTestId("control-points")).toBeVisible();
}

export async function expectBadges(page: Page, expected: Record<PointId, string>): Promise<void> {
  for (const id of POINT_IDS) {
    await expect(page.getByTestId(`control-point-${id}`), id).toContainText(expected[id]);
  }
}
