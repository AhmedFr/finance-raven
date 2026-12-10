import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import {
  BALANCES_AFTER_RECEIPT,
  CAISSES_TEXTS,
  ENVELOPES,
  RECEIPT_LINES,
  RECEIPT_TRANSFER,
  RESERVE_AFTER_URSSAF,
} from "./caisses.constants";
import { expectEnvelopeAmounts, openCaisses } from "./caisses.envelopes";
import { expectReceiptSheet, readTransfers, validateSheet, waitForSheet } from "./caisses.proposal";
import { noSettle } from "./caisses.settle";
import type { Settle } from "./caisses.settle";
import { parseAmount } from "./caisses.amounts";
import { RECEIPT_LABEL } from "./releves.constants";
import { confirmSuggestion, openTransactions } from "./releves.reconcile";

export async function splitReceipt(page: Page, settle: Settle = noSettle): Promise<void> {
  await openTransactions(page);
  await confirmSuggestion(page, new RegExp(RECEIPT_LABEL, "i"));
  const sheet = await expectReceiptSheet(page, RECEIPT_LINES);
  const transfers = sheet.getByTestId("transfer-line");
  await expect(transfers).toHaveCount(1);
  await expect(transfers.first()).toContainText(RECEIPT_TRANSFER.text);
  const [text] = await readTransfers(sheet);
  expect(parseAmount(text.replace(RECEIPT_TRANSFER.text, ""))).toBe(RECEIPT_TRANSFER.amount);
  await validateSheet(page, sheet, CAISSES_TEXTS.validateReceipt, CAISSES_TEXTS.receiptSaved);
  await settle((c) => c.allocations.some((a) => a.origin === "split"));
  await openCaisses(page);
  await expectEnvelopeAmounts(page, BALANCES_AFTER_RECEIPT);
}

export async function withdrawForUrssaf(page: Page, settle: Settle = noSettle): Promise<void> {
  await openTransactions(page);
  await confirmSuggestion(page, /URSSAF/i);
  const sheet = await waitForSheet(page, CAISSES_TEXTS.taxTitle);
  await expect(sheet.getByTestId("split-line")).toHaveCount(1);
  await expect(sheet.getByLabel(CAISSES_TEXTS.amountFor(ENVELOPES.reserve))).toHaveValue(/^1234([.,]00)?$/);
  await validateSheet(page, sheet, CAISSES_TEXTS.validateTax, CAISSES_TEXTS.taxSaved);
  await settle((c) => c.allocations.some((a) => a.origin === "tax_payment"));
  await openCaisses(page);
  await expectEnvelopeAmounts(page, { [ENVELOPES.reserve]: RESERVE_AFTER_URSSAF });
}
