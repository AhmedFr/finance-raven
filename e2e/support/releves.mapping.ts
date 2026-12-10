import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { UNKNOWN_BANK } from "./releves.constants";

async function setOption(select: Locator, wanted: string): Promise<void> {
  const options = await select.locator("option").evaluateAll((nodes) =>
    nodes.map((node) => ({ value: (node as HTMLOptionElement).value, text: node.textContent ?? "" })),
  );
  const match = options.find((o) => o.value === wanted || o.text.trim() === wanted);
  if (!match) throw new Error(`No option "${wanted}" among ${JSON.stringify(options)}`);
  await select.selectOption(match.value);
}

async function setField(form: Locator, label: string, value: string): Promise<void> {
  const field = form.getByLabel(label, { exact: true });
  const tag = await field.evaluate((node) => node.tagName);
  if (tag === "SELECT") await setOption(field, value);
  else await field.fill(value);
}

export async function fillMapping(page: Page): Promise<void> {
  const form = page.getByTestId("column-mapping");
  await expect(form).toBeVisible();
  await setField(form, "Banque", UNKNOWN_BANK);
  await setField(form, "Séparateur", ";");
  await setField(form, "Séparateur décimal", ",");
  await setField(form, "Format de date", "DD.MM.YYYY");
  await setField(form, "Colonne date", "Jour");
  await setField(form, "Colonne débit", "Débit");
  await setField(form, "Colonne crédit", "Crédit");
  await setField(form, "Colonne libellé", "Opération");
  await setField(form, "Colonne solde", "Solde");
  await setField(form, "Devise", "EUR");
}
