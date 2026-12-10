import { describe, expect, it } from "vitest";
import { accountLines } from "./accountLines";
import { datedRates, makeAccount, makeSnapshot, makeTx, usdRate } from "./networth.fixtures";
import { ecbLookup, profileLookup, withFallback } from "../fx";
import type { Profile } from "../model.types";

const base = { transactions: [], asOf: "2026-12-15" };

describe("accountLines", () => {
  it("keeps EUR amounts without conversion", () => {
    const [line] = accountLines({ ...base, accounts: [makeAccount()], balances: [makeSnapshot({ amount: 1234.56 })], lookup: usdRate(2) });
    expect(line).toMatchObject({ amount: 1234.56, eur: 1234.56, status: "ok", date: "2026-11-30", scope: "pro", kind: "courant", currency: "EUR" });
  });

  it("converts at the rate of the balance date", () => {
    const account = makeAccount({ id: "usd", currency: "USD" });
    const balances = [makeSnapshot({ accountId: "usd", date: "2026-11-30", amount: 1000 })];
    const [line] = accountLines({ ...base, accounts: [account], balances, lookup: datedRates });
    expect(line.eur).toBe(800);
    const later = [makeSnapshot({ accountId: "usd", date: "2026-12-05", amount: 1000 })];
    expect(accountLines({ ...base, accounts: [account], balances: later, lookup: datedRates })[0].eur).toBe(900);
  });

  it("uses the date of the last transaction as the balance date", () => {
    const account = makeAccount({ id: "usd", currency: "USD" });
    const balances = [makeSnapshot({ accountId: "usd", date: "2026-11-30", amount: 1000 })];
    const transactions = [makeTx({ accountId: "usd", date: "2026-12-03", amount: 100, currency: "USD" })];
    const [line] = accountLines({ ...base, transactions, accounts: [account], balances, lookup: datedRates });
    expect(line).toMatchObject({ amount: 1100, date: "2026-12-03", eur: 990 });
  });

  it("flags a missing balance", () => {
    const [line] = accountLines({ ...base, accounts: [makeAccount()], balances: [], lookup: usdRate(1) });
    expect(line).toMatchObject({ amount: null, date: null, eur: null, status: "missing_balance" });
  });

  it("falls back to the opening balance and later transactions", () => {
    const account = makeAccount({ openingBalance: { date: "2026-01-01", amount: 500 } });
    const transactions = [makeTx({ date: "2026-02-01", amount: -50 })];
    const [line] = accountLines({ ...base, transactions, accounts: [account], balances: [], lookup: usdRate(1) });
    expect(line).toMatchObject({ amount: 450, eur: 450, status: "ok" });
  });

  it("flags a missing rate and keeps the original amount", () => {
    const account = makeAccount({ id: "gbp", currency: "GBP" });
    const balances = [makeSnapshot({ accountId: "gbp", amount: 300 })];
    const [line] = accountLines({ ...base, accounts: [account], balances, lookup: usdRate(1) });
    expect(line).toMatchObject({ amount: 300, eur: null, status: "missing_rate" });
  });

  it("uses the profile rate when ECB has none, through withFallback", () => {
    const account = makeAccount({ id: "usd", currency: "USD" });
    const balances = [makeSnapshot({ accountId: "usd", date: "2026-11-30", amount: 100 })];
    const profile = { USD: 0.5 } as Profile["fxToEur"];
    const ecb = ecbLookup([{ date: "2026-11-30", currency: "USD", perEur: 1.25 }]);
    const fallback = profileLookup(profile);
    expect(accountLines({ ...base, accounts: [account], balances, lookup: withFallback(ecb, fallback) })[0].eur).toBe(80);
    expect(accountLines({ ...base, accounts: [account], balances, lookup: withFallback(ecbLookup([]), fallback) })[0].eur).toBe(50);
    expect(accountLines({ ...base, accounts: [account], balances, lookup: withFallback(null, fallback) })[0].eur).toBe(50);
  });

  it("ignores balances after asOf", () => {
    const balances = [makeSnapshot({ date: "2026-12-20", amount: 999 })];
    const [line] = accountLines({ ...base, accounts: [makeAccount()], balances, lookup: usdRate(1) });
    expect(line.status).toBe("missing_balance");
  });
});
