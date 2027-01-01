import { endOfMonthIso } from "../dates/dates";
import { createLedger, eurOf } from "../ledger/ledger";
import type { Entry } from "../model.types";
import { projectReceipts } from "../projection/projection";
import type { Forecast, ForecastInput, ForecastReceipt } from "./forecast.types";
import { isLatePlanned, moveLatePlanned } from "./latePlanned";
import { repriceForecast } from "./repriceForecast";

export function buildForecast(input: ForecastInput): Forecast {
  const { sources, entries, projections, fx, today, untilMonthIndex } = input;
  const repriced = repriceForecast(input, fx);
  const projected = projectReceipts({
    projections, sources, entries, profile: repriced.profile, today, untilMonthIndex,
  });

  const receipts: ForecastReceipt[] = [];
  const ledgerEntries: Entry[] = [];

  const datedEntries = moveLatePlanned(repriced.entries, today);
  repriced.entries.forEach((entry, i) => {
    const dated = datedEntries[i];
    ledgerEntries.push(dated);
    receipts.push({
      date: dated.date,
      eur: eurOf(dated, repriced.profile),
      currency: dated.currency,
      kind: dated.status === "recu" ? "received" : "planned",
      sourceId: dated.sourceId,
      late: isLatePlanned(entry, today),
    });
  });

  for (const p of projected) {
    const date = endOfMonthIso(p.receiptMonthIndex);
    ledgerEntries.push({
      id: `projected:${p.sourceId}:${p.receiptMonthIndex}:${p.currency}`,
      date,
      sourceId: p.sourceId,
      label: "",
      amount: p.eur,
      currency: "EUR",
      eurReceived: null,
      status: "prevu",
      zone: p.zone,
    });
    receipts.push({ date, eur: p.eur, currency: p.currency, kind: "projected", sourceId: p.sourceId, late: false });
  }

  receipts.sort((a, b) => a.date.localeCompare(b.date));
  return { today, untilMonthIndex, receipts, ledger: createLedger(repriced.profile, ledgerEntries) };
}
