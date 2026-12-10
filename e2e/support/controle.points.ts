import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { POINT_IDS, TEXTS } from "./controle.constants";
import type { PointId } from "./controle.constants";

export async function openControle(page: Page): Promise<void> {
  await page.goto("/controle");
  await expect(page.getByRole("heading", { name: TEXTS.heading, level: 1 })).toBeVisible();
  await expect(page.getByRole("navigation", { name: TEXTS.nav })).toBeVisible();
  await expect(page.getByTestId("control-points")).toBeVisible();
}

export async function expectBadges(page: Page, expected: Record<PointId, string>): Promise<void> {
  for (const id of POINT_IDS) {
    await expect(page.getByTestId(`control-point-${id}`), id).toContainText(expected[id]);
  }
}
