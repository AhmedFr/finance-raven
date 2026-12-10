import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { CSV_SEPARATOR, LEDGER_HEADERS, TEXTS } from "./controle.constants";

export async function downloadLedgerFirstLine(page: Page): Promise<string> {
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: TEXTS.ledgerButton }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("livre-des-recettes-tout.csv");
  const path = await file.path();
  const text = readFileSync(path, "utf8").replace("﻿", "");
  return text.split(/\r?\n/)[0];
}

export const expectedLedgerHeader = (): string => LEDGER_HEADERS.join(CSV_SEPARATOR);
