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
const PURCHASE_LABEL = "Écran de travail";
const PURCHASE_AMOUNT = 1234;
const SUBSCRIPTION_LABEL = "Hébergement test";
const SUBSCRIPTION_AMOUNT = 10;
const NEXT_AMOUNT = 20;

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s/g, "\\s");
const eur = (n: number) => new RegExp(escapeRe(new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n)));

async function seedV1(page: Page) {
  await page.goto("/decouvrir");
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [STORAGE_KEY, JSON.stringify(v1PersistedState)]);
  await page.reload();
}

test("Dépenses: log a purchase and a subscription, change its price, filter, cancel, feed the simulator", async ({ page }) => {
  const now = new Date();
  const today = iso(now);
  const firstOfMonth = iso(new Date(now.getFullYear(), now.getMonth(), 1));
  const expectedCharges = PURCHASE_AMOUNT + SUBSCRIPTION_AMOUNT;
  await seedV1(page);

  await goToPage(page, "Dépenses");
  await expect(page).toHaveURL(/\/depenses/);
  await expect(page.getByRole("heading", { name: "Dépenses", level: 1 })).toBeVisible();
  await expect(page.getByText("Aucun achat pour l'instant.")).toBeVisible();
  await expect(page.getByText("Aucun abonnement pour l'instant.")).toBeVisible();

  await page.getByRole("button", { name: "Ajouter un achat" }).click();
  const purchaseDialog = page.getByRole("dialog");
  await purchaseDialog.getByLabel("Date d'achat").fill(today);
  await purchaseDialog.getByLabel("Libellé").fill(PURCHASE_LABEL);
  await purchaseDialog.getByLabel("Montant").fill(String(PURCHASE_AMOUNT));
  await purchaseDialog.getByLabel("Usage").selectOption({ label: "Pro" });
  await purchaseDialog.getByLabel("Catégorie").selectOption({ label: "Matériel" });
  await purchaseDialog.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const purchaseRow = page.getByTestId("purchase-row").filter({ hasText: PURCHASE_LABEL });
  await expect(purchaseRow).toHaveCount(1);
  await expect(purchaseRow).toContainText(eur(PURCHASE_AMOUNT));
  await expect(purchaseRow).toContainText("Matériel");
  await expect(page.getByTestId("kpi-spent-month")).toContainText(eur(PURCHASE_AMOUNT));

  await page.getByRole("button", { name: "Ajouter un abonnement" }).click();
  const subDialog = page.getByRole("dialog");
  await subDialog.getByLabel("Nom de l'abonnement").fill(SUBSCRIPTION_LABEL);
  await subDialog.getByLabel("Usage").selectOption({ label: "Pro" });
  await subDialog.getByLabel("Montant").fill(String(SUBSCRIPTION_AMOUNT));
  await subDialog.getByLabel("Période").selectOption({ label: "Par mois" });
  await subDialog.getByLabel("Date de début").fill(firstOfMonth);
  await subDialog.getByRole("button", { name: "Ajouter", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const subRow = page.getByTestId("subscription-row").filter({ hasText: SUBSCRIPTION_LABEL });
  await expect(subRow).toHaveCount(1);
  await expect(subRow).toContainText(/10\s*€\s*\/\s*mois/);
  await expect(page.getByTestId("kpi-spent-month")).toContainText(eur(expectedCharges));
  await expect(page.getByTestId("kpi-subs-now")).toContainText(eur(SUBSCRIPTION_AMOUNT));

  await page.getByRole("button", { name: `Changer de formule pour ${SUBSCRIPTION_LABEL}` }).click();
  const priceDialog = page.getByRole("dialog");
  await priceDialog.getByLabel("Montant").fill(String(NEXT_AMOUNT));
  await priceDialog.getByRole("button", { name: "Programmer le changement" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const change = page.getByTestId("upcoming-change").filter({ hasText: SUBSCRIPTION_LABEL });
  await expect(change).toHaveCount(1);
  await expect(change).toContainText(/10\s*€\s*\/\s*mois vers 20\s*€\s*\/\s*mois/);
  await expect(page.getByTestId("kpi-subs-next")).toContainText(eur(NEXT_AMOUNT));
  await expect(page.getByTestId("kpi-spent-month")).toContainText(eur(expectedCharges));

  const filter = page.getByRole("radiogroup", { name: "Filtrer par usage" });
  await filter.getByRole("radio", { name: "Perso" }).click();
  await expect(filter.getByRole("radio", { name: "Perso" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByTestId("purchase-row")).toHaveCount(0);
  await expect(page.getByTestId("subscription-row")).toHaveCount(0);
  await expect(page.getByTestId("upcoming-change")).toHaveCount(0);
  await filter.getByRole("radio", { name: "Pro" }).click();
  await expect(page.getByTestId("purchase-row")).toHaveCount(1);
  await expect(page.getByTestId("subscription-row")).toHaveCount(1);
  await filter.getByRole("radio", { name: "Tout" }).click();

  await page.getByRole("button", { name: `Résilier ${SUBSCRIPTION_LABEL}` }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirmer la résiliation" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByTestId("upcoming-change").filter({ hasText: SUBSCRIPTION_LABEL })).toContainText(/fin le/);
  await expect(page.getByTestId("kpi-spent-month")).toContainText(eur(expectedCharges));

  await page.goto("/bascule/simulateur");
  const charges = page.getByRole("spinbutton", { name: "Charges annuelles" });
  await expect(charges).toBeVisible();
  await expect(charges).toHaveValue(String(expectedCharges));
  await expect(page.getByText(/dépenses pro/).first()).toBeVisible();
});
