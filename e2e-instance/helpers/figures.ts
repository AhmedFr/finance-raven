import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { FIGURE_ROUTES } from "../constants";
import { waitForReady } from "./instanceSession";

export type Figures = Record<string, string>;

export const MODE_DEPENDENT_CARDS = ["start-checklist", "tour-offer"];

async function stableText(page: Page): Promise<string> {
  let previous = "";
  await expect
    .poll(
      async () => {
        const text = await readMainTextWithout(page, MODE_DEPENDENT_CARDS);
        const same = text.length > 0 && text === previous;
        previous = text;
        return same;
      },
      { intervals: [300], timeout: 15_000 },
    )
    .toBe(true);
  return previous;
}

export async function readFigure(page: Page, origin: string, route: string): Promise<string> {
  await page.goto(`${origin}${route}`);
  await waitForReady(page);
  await expect(page.locator("main")).toBeVisible();
  if (route === "/bascule/simulateur") await expect(page.getByTestId("status-result-micro")).toContainText(/\d/);
  return stableText(page);
}

export async function readFigures(page: Page, origin: string): Promise<Figures> {
  const figures: Figures = {};
  for (const route of FIGURE_ROUTES) figures[route] = await readFigure(page, origin, route);
  return figures;
}

export async function readMainTextWithout(page: Page, testIds: string[]): Promise<string> {
  return page.locator("main").evaluate(
    (main, ids) => {
      const clone = main.cloneNode(true) as HTMLElement;
      for (const id of ids) clone.querySelectorAll(`[data-testid="${id}"]`).forEach((el) => el.remove());
      return clone.innerText || clone.textContent || "";
    },
    testIds,
  );
}
