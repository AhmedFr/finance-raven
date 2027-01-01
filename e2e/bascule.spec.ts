import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { goToPage } from "./support/nav";

const y = new Date().getFullYear();
const STORAGE_KEY = "finance-raven:v1";
const SEEDED_SOURCE_NAME = "Studio Nord";
const SEEDED_ENTRY_LABEL = "Mission de démarrage";

const v1PersistedState = {
  state: {
    onboarded: true,
    profile: {
      activity: "bnc_ssi",
      creationDate: `${y - 1}-03-01`,
      urssafFrequency: "mensuelle",
      acre: false,
      versementLiberatoire: false,
      fiscalParts: 1,
      otherIncomeByYear: {},
      monthlyBudget: 2000,
      cfePerYear: 500,
      fxToEur: { USD: 0.87, GBP: 1.17, CHF: 1.07 },
      rateOverrides: {},
    },
    sources: [{ id: "seed-studio", name: SEEDED_SOURCE_NAME, currency: "EUR", zone: "FR" }],
    entries: [
      { id: "seed-e1", date: `${y - 1}-06-10`, sourceId: "seed-studio", label: "Première facture", amount: 2400, currency: "EUR", eurReceived: null, status: "recu", zone: "FR" },
      { id: "seed-e2", date: `${y}-01-15`, sourceId: "seed-studio", label: SEEDED_ENTRY_LABEL, amount: 3100, currency: "EUR", eurReceived: null, status: "recu", zone: "FR" },
    ],
    paid: { urssaf: {}, ir: {}, cfe: {} },
    ui: { year: null },
    lastExportAt: null,
  },
  version: 1,
};
const MONTHLY_PROJECTION = 200000;
const MONTHS_SHORT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

function planProjection(now: Date) {
  const monthIndex = (now.getMonth() + 1) % 12;
  const year = now.getFullYear() + (now.getMonth() === 11 ? 1 : 0);
  const monthDays = new Date(year, monthIndex + 1, 0).getDate();
  const coveredDays = monthDays - 15;
  const prorated = Math.round((MONTHLY_PROJECTION * coveredDays) / monthDays);
  const amount = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(prorated);
  return {
    from: `${year}-${String(monthIndex + 1).padStart(2, "0")}-16`,
    year,
    receiptMonth: `${MONTHS_SHORT[monthIndex]} ${year}`,
    amountPattern: new RegExp(amount.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s/g, "\\s")),
  };
}

async function seedV1(page: Page) {
  await page.goto("/decouvrir");
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [STORAGE_KEY, JSON.stringify(v1PersistedState)]);
  await page.reload();
}

const subNav = (page: Page) => page.getByRole("navigation", { name: "Sections Bascule" });

test("Bascule: migrate a v1 state, track an activity, project, simulate, prepare the dossier", async ({ page }) => {
  const plan = planProjection(new Date());
  await seedV1(page);

  await page.goto("/encaissements");
  await expect(page.getByText(SEEDED_SOURCE_NAME).first()).toBeVisible();
  await expect(page.getByText(SEEDED_ENTRY_LABEL).first()).toBeVisible();

  await goToPage(page, "Bascule");
  await expect(page).toHaveURL(/\/bascule\/calendrier/);
  await expect(page.getByRole("heading", { name: "Bascule", level: 1 })).toBeVisible();

  await subNav(page).getByRole("link", { name: "Activités" }).click();
  await page.getByRole("button", { name: "Ajouter une activité" }).click();
  const activityDialog = page.getByRole("dialog");
  await activityDialog.getByLabel("Nom de l'activité").fill("Conseil");
  await activityDialog.getByLabel("Statut").selectOption({ label: "À déclarer" });
  await activityDialog.getByRole("checkbox", { name: SEEDED_SOURCE_NAME }).check();
  await activityDialog.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByTestId("activity-row").filter({ hasText: "Conseil" })).toBeVisible();

  await goToPage(page, "Accueil");
  await expect(page.getByText("Une activité à déclarer")).toBeVisible();

  await goToPage(page, "Bascule");
  await subNav(page).getByRole("link", { name: "Calendrier" }).click();
  await expect(page.getByTestId("exit-summary")).toContainText("Pas de sortie prévue");
  await page.getByRole("button", { name: "Ajouter une projection" }).click();
  const projectionDialog = page.getByRole("dialog");
  await projectionDialog.getByLabel("Du").fill(plan.from);
  await projectionDialog.getByLabel("Montant mensuel").fill(String(MONTHLY_PROJECTION));
  await projectionDialog.getByLabel("Décalage de paiement").selectOption({ label: "Même mois" });
  await projectionDialog.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("button", { name: "Supprimer la période" }).first()).toBeVisible();

  const firstOver = plan.year;
  const exitYear = firstOver + 1;
  const exitDateText = `1er janvier ${exitYear + 1}`;
  await expect(page.getByTestId("exit-summary")).toContainText(`Sortie obligatoire le ${exitDateText}`);
  await expect(page.getByTestId(`exit-year-${firstOver - 1}`)).toContainText("Pas de risque");
  const firstOverRow = page.getByTestId(`exit-year-${firstOver}`);
  await expect(firstOverRow).toContainText("Première année au-dessus");
  await expect(firstOverRow).toContainText("Projeté");
  const exitRow = page.getByTestId(`exit-year-${exitYear}`);
  await expect(exitRow).toContainText("Sortie obligatoire");
  await expect(exitRow).toContainText(`le ${exitDateText}`);
  await expect(exitRow).toContainText("Projeté");
  await expect(page.getByTestId("exit-summary")).toContainText(`Tu peux rester en micro jusqu'au 31 décembre ${exitYear}.`);
  await expect(firstOverRow).toContainText("Tu peux rester en micro toute cette année et la suivante.");
  await expect(exitRow).toContainText("Dernière année en micro");
  await expect(page.getByTestId(`exit-year-${exitYear + 1}`)).toContainText("La micro n'est plus possible.");
  const firstReceipt = page.getByRole("listitem").filter({ hasText: `${plan.receiptMonth} · ${SEEDED_SOURCE_NAME}` });
  await expect(firstReceipt).toContainText("Projeté");
  await expect(firstReceipt).toContainText(plan.amountPattern);

  await subNav(page).getByRole("link", { name: "Simulateur" }).click();
  const sasu = page.getByTestId("status-result-sasu_is");
  await expect(sasu).toContainText("Net dans ta poche");
  const before = await sasu.innerText();
  const salary = page.getByLabel("Part en rémunération");
  const max = Number((await salary.getAttribute("max")) ?? "1");
  await salary.fill(String(max * 0.9));
  await expect(sasu).not.toHaveText(before);
  expect(await page.getByTestId("status-result-micro").innerText()).toMatch(/Net dans ta poche[\s\S]*\d/);

  await subNav(page).getByRole("link", { name: "Dossier" }).click();
  await expect(page.getByRole("heading", { name: "Dossier pour le RDV comptable" })).toBeVisible();
  await expect(page.getByTestId("question-row")).toHaveCount(6);
  await expect(page.getByLabel("Question 4", { exact: true })).toHaveValue(/holding/);
  await expect(page.getByText(/Conseil.*: À déclarer/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Imprimer ou enregistrer en PDF" })).toBeVisible();

  await page.evaluate(() => Object.defineProperty(navigator, "canShare", { value: undefined, configurable: true }));
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Télécharger les CSV (zip)" }).click();
  expect((await download).suggestedFilename()).toMatch(/^dossier-comptable-\d{4}-\d{2}-\d{2}\.zip$/);
});

test("Bascule routes have no horizontal scroll at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: /données de démo/ }).click();
  for (const path of ["calendrier", "simulateur", "activites", "dossier"]) {
    await page.goto(`/bascule/${path}`);
    await expect(page.getByRole("heading", { name: "Bascule", level: 1 })).toBeVisible();
    if (path === "simulateur") await expect(page.getByTestId("status-result-micro")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("Bascule: the demo data shows what an exchange rate move changes", async ({ page }) => {
  await page.goto("/bienvenue");
  await page.getByRole("button", { name: /données de démo/ }).click();
  await expect(page.getByText("À garder sur ton compte")).toBeVisible();
  await page.goto("/bascule/calendrier");
  await expect(page.getByTestId("fx-note")).toContainText("taux saisi dans Réglages");
  const card = page.getByTestId("fx-cases");
  await expect(card.getByTestId("fx-case-low")).toContainText("de moins");
  await expect(card.getByTestId("fx-case-mid")).toContainText("Au taux actuel");
  await expect(card.getByTestId("fx-case-high")).toContainText("de plus");
  const revenue = async (id: string) =>
    Number((await card.getByTestId(`fx-case-${id}`).locator("dd").nth(1).innerText()).replace(/\D/g, ""));
  expect(await revenue("low")).toBeLessThan(await revenue("mid"));
  expect(await revenue("mid")).toBeLessThan(await revenue("high"));
});
