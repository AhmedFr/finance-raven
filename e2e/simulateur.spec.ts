import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

async function openSimulator(page: Page) {
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: /données de démo/ }).click();
  await page.goto("/bascule/simulateur");
  await expect(page.getByTestId("status-result-micro")).toBeVisible();
}

test.use({ viewport: { width: 360, height: 780 } });

test("Simulateur: compares the five choices and shows the VFL conditions without page overflow", async ({ page }) => {
  await openSimulator(page);
  for (const id of ["micro_bareme", "micro_vfl", "ei_reel", "eurl_is", "sasu_is"]) {
    await expect(page.getByTestId(`compare-${id}`)).toContainText("Net par an", { timeout: 20000 });
  }
  await expect(page.getByTestId("compare-micro_vfl")).toContainText(/Sous conditions|Trop tard pour/);
  const conditions = page.getByTestId("vfl-conditions");
  await expect(conditions).toContainText("revenu fiscal de référence");
  await expect(conditions).toContainText("ne peut pas vérifier");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("Simulateur: applying the best split moves the sliders", async ({ page }) => {
  await openSimulator(page);
  const salary = page.getByLabel("Part en rémunération");
  const dividends = page.getByLabel("Part distribuée en dividendes");
  await salary.fill("10");
  await dividends.fill("10");
  const sasu = page.getByTestId("status-result-sasu_is");
  const sentence = sasu.getByText(/Meilleure répartition :/);
  await expect(sentence).toBeVisible({ timeout: 20000 });
  const [, best, share] = (await sentence.innerText()).match(/(\d+)\s%\D+(\d+)\s%/) ?? [];
  await sasu.getByRole("button", { name: "Utiliser ces parts" }).click();
  await expect(salary).toHaveValue(best);
  await expect(dividends).toHaveValue(share);
  await expect(sasu).toContainText("tes parts sont déjà les meilleures");
});

test("Simulateur: no salary warns about retirement quarters in EURL and SASU", async ({ page }) => {
  await openSimulator(page);
  await page.getByLabel("Part en rémunération").fill("0");
  await expect(page.getByTestId("status-result-eurl_is")).toContainText("trimestres de retraite : à vérifier");
  await expect(page.getByTestId("status-result-sasu_is")).toContainText("ne valide aucun trimestre");
});
