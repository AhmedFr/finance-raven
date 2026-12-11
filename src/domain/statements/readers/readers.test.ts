import { describe, expect, it } from "vitest";
import autreBanque from "../../../../fixtures/releves/autre-banque-2026-11.csv?raw";
import indy from "../../../../fixtures/releves/indy-2026-11.csv?raw";
import indyStatement from "../../../../fixtures/releves/indy-releve-2026-11.csv?raw";
import lclOfx from "../../../../fixtures/releves/lcl-2026-11.ofx?raw";
import genericOfx from "../../../../fixtures/releves/releve-generique-2026-11.ofx?raw";
import overlap from "../../../../fixtures/releves/revolut-2026-11-chevauchement.csv?raw";
import revolut from "../../../../fixtures/releves/revolut-2026-11.csv?raw";
import wiseEur from "../../../../fixtures/releves/wise-eur-2026-11.csv?raw";
import wiseUsd from "../../../../fixtures/releves/wise-usd-2026-11.csv?raw";
import type { ColumnMapping, ReadResult, ReadSuccess } from "../statements.types";
import { encodeWindows1252 } from "../text/testing/encodeWindows1252";
import { READERS, findMapping, readStatement, readerInfo, sniffCsv } from "./index";

const lclCsv = [
  "Date;Libellé;Montant;Solde",
  "22/11/2026;CB CARREFOUR;-42,10;1543,00",
  "18/11/2026;PRLV SEPA EDF;-64,90;1585,10",
  "13/11/2026;VIR SEPA RECU /DE WISE PAYMENTS LTD;1500,00;1650,00",
  "05/11/2026;PRLV SEPA LOYER;-850,00;150,00",
  "",
].join("\n");

const utf8 = (text: string) => new TextEncoder().encode(text);
const read = (bytes: Uint8Array, mappings: ColumnMapping[] = []) =>
  readStatement({ bytes, fileName: "x", mapping: null }, mappings);

function success(result: ReadResult): ReadSuccess {
  if (!result.ok) throw new Error(`${result.reason}: ${result.message}`);
  return result;
}

const MAPPING: ColumnMapping = {
  id: "m1",
  bank: "Autre banque",
  delimiter: ";",
  encoding: "utf-8",
  decimal: ",",
  dateFormat: "DD.MM.YYYY",
  columns: {
    date: "Jour",
    amount: null,
    debit: "Débit",
    credit: "Crédit",
    label: "Opération",
    counterparty: null,
    balance: "Solde",
    currency: null,
  },
  defaultCurrency: "EUR",
  updatedAt: "2026-12-01T10:00:00Z",
};

describe("reader sources", () => {
  it("records an unverified public source for every reader", () => {
    expect(READERS.map((reader) => reader.id).sort()).toEqual(
      ["csv-mapping", "indy", "lcl-csv", "lcl-ofx", "lcl-pdf", "ofx", "revolut", "trade-republic-pdf", "wise"].sort(),
    );
    for (const reader of READERS) {
      expect(reader.verified).toBe(
        reader.id === "lcl-pdf" || reader.id === "indy" || reader.id === "trade-republic-pdf",
      );
      expect(reader.source.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(reader.source.url).toMatch(/^https:\/\//);
    }
    expect(readerInfo("wise").bank).toBe("Wise");
  });
});

describe("wise", () => {
  it("reads the EUR statement in chronological order with balances", () => {
    const result = success(read(utf8(wiseEur)));
    expect(result.readerId).toBe("wise");
    expect(result.rows.map((row) => [row.date, row.amount])).toEqual([
      ["2026-11-03", -8],
      ["2026-11-06", 3000],
      ["2026-11-12", -1500],
      ["2026-11-25", -4.5],
    ]);
    expect(result.rows[1]).toMatchObject({
      counterparty: "Client Nord",
      rawLabel: "Received money from Client Nord with reference FACT-2026-11",
    });
    expect(result.rows[2].counterparty).toBe("Compte courant perso");
    expect(result.rows[0].counterparty).toBe("Hébergement web");
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-25", amount: 1987.5 });
    expect(result.periodStart).toBe("2026-11-03");
    expect(result.periodEnd).toBe("2026-11-25");
  });

  it("reads the USD statement", () => {
    const result = success(read(utf8(wiseUsd)));
    expect(result.rows.map((row) => [row.currency, row.amount])).toEqual([
      ["USD", 2000],
      ["USD", -1000],
    ]);
    expect(result.endBalances.USD).toEqual({ date: "2026-11-10", amount: 1000 });
  });

  it("keeps file order for same-day rows of a newest first export", () => {
    const text = [
      '"TransferWise ID","Date","Amount","Currency","Description","Payment Reference","Running Balance"',
      '"B","05-11-2026","-10.00","EUR","Second","","90.00"',
      '"A","05-11-2026","-5.00","EUR","First","","100.00"',
      '"Z","01-11-2026","105.00","EUR","Start","","105.00"',
    ].join("\n");
    const result = success(read(utf8(text)));
    expect(result.rows.map((row) => row.rawLabel)).toEqual(["Start", "First", "Second"]);
    expect(result.endBalances.EUR?.amount).toBe(90);
  });

  const wiseHeader = '"TransferWise ID","Date","Amount","Currency","Description","Payment Reference","Running Balance"';

  it("takes the latest balance of a newest first file whose rows share one date", () => {
    const text = [
      wiseHeader,
      '"B","03-11-2026","-5.00","EUR","Second","","95.00"',
      '"A","03-11-2026","-5.00","EUR","First","","100.00"',
    ].join("\n");
    const result = success(read(utf8(text)));
    expect(result.rows.map((row) => row.rawLabel)).toEqual(["First", "Second"]);
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-03", amount: 95 });
  });

  it("keeps the order of an oldest first file whose rows share one date", () => {
    const text = [
      wiseHeader,
      '"A","03-11-2026","-5.00","EUR","First","","100.00"',
      '"B","03-11-2026","-5.00","EUR","Second","","95.00"',
    ].join("\n");
    const result = success(read(utf8(text)));
    expect(result.rows.map((row) => row.rawLabel)).toEqual(["First", "Second"]);
    expect(result.endBalances.EUR?.amount).toBe(95);
  });

  it("detects the order from the first pair of rows with different dates", () => {
    const text = [
      wiseHeader,
      '"C","05-11-2026","-5.00","EUR","Third","","80.00"',
      '"B","03-11-2026","-5.00","EUR","Second","","85.00"',
      '"A","03-11-2026","-5.00","EUR","First","","90.00"',
    ].join("\n");
    const result = success(read(utf8(text)));
    expect(result.rows.map((row) => row.rawLabel)).toEqual(["First", "Second", "Third"]);
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-05", amount: 80 });
  });
});

describe("revolut", () => {
  it("reads completed rows with balances", () => {
    const result = success(read(utf8(revolut)));
    expect(result.readerId).toBe("revolut");
    expect(result.rows).toHaveLength(8);
    expect(result.rows[0]).toMatchObject({ date: "2026-11-02", amount: -6.4, balanceAfter: 393.6 });
    expect(result.rows[2].date).toBe("2026-11-10");
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-28", amount: 358.35 });
  });

  it("shares rows with the overlapping file", () => {
    const first = success(read(utf8(revolut)));
    const second = success(read(utf8(overlap)));
    const tail = first.rows.filter((row) => row.date >= "2026-11-20");
    expect(second.rows.slice(0, 4)).toEqual(tail);
    expect(second.rows).toHaveLength(6);
  });

  it("drops rows that are not completed and folds the fee into the amount", () => {
    const text = [
      "Type,Product,Started Date,Completed Date,Description,Amount,Fee,Currency,State,Balance",
      "CARD_PAYMENT,Current,2026-11-02 08:00:00,,Pending shop,-3.00,0.00,EUR,PENDING,",
      "CARD_PAYMENT,Current,2026-11-02 09:00:00,2026-11-02 09:00:00,Reverted shop,-4.00,0.00,EUR,REVERTED,100.00",
      "EXCHANGE,Current,2026-11-03 09:00:00,2026-11-03 09:00:05,Change,-50.00,0.50,EUR,COMPLETED,49.50",
    ].join("\n");
    const result = success(read(utf8(text)));
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].amount).toBe(-50.5);
  });
});

describe("lcl csv", () => {
  it("reads windows-1252 bytes with decimal commas", () => {
    const bytes = encodeWindows1252(lclCsv);
    expect(new TextDecoder("utf-8").decode(bytes)).toContain("�");
    const result = success(read(bytes));
    expect(result.readerId).toBe("lcl-csv");
    expect(result.bank).toBe("LCL");
    expect(result.rows.map((row) => [row.date, row.amount, row.rawLabel])).toEqual([
      ["2026-11-05", -850, "PRLV SEPA LOYER"],
      ["2026-11-13", 1500, "VIR SEPA RECU /DE WISE PAYMENTS LTD"],
      ["2026-11-18", -64.9, "PRLV SEPA EDF"],
      ["2026-11-22", -42.1, "CB CARREFOUR"],
    ]);
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-22", amount: 1543 });
  });
});

describe("ofx readers", () => {
  it("reads LCL OFX SGML by bank id and uses LEDGERBAL", () => {
    const result = success(read(encodeWindows1252(lclOfx)));
    expect(result.readerId).toBe("lcl-ofx");
    expect(result.rows).toHaveLength(4);
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-22", amount: 1543 });
    expect(result.periodStart).toBe("2026-11-01");
    expect(result.periodEnd).toBe("2026-11-30");
  });

  it("gives the same rows as the LCL CSV", () => {
    const csv = success(read(encodeWindows1252(lclCsv)));
    const ofx = success(read(utf8(lclOfx)));
    const pick = (result: ReadSuccess) => result.rows.map((row) => [row.date, row.amount, row.rawLabel]);
    expect(pick(ofx)).toEqual(pick(csv));
  });

  it("reads generic OFX XML with the ORG as bank name", () => {
    const result = success(read(utf8(genericOfx)));
    expect(result.readerId).toBe("ofx");
    expect(result.bank).toBe("Banque Exemple");
    expect(result.rows.map((row) => row.amount)).toEqual([-23.5, 480, -12]);
    expect(result.rows[0].rawLabel).toBe("Papeterie du Port CARTE 4321");
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-30", amount: 2444.5 });
  });

  it("names the bank OFX without ORG and skips unsupported currencies", () => {
    const text = genericOfx.replace("<FI><ORG>Banque Exemple</ORG><FID>12345</FID></FI>", "").replace("<CURDEF>EUR", "<CURDEF>SEK");
    const result = read(utf8(text));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("unsupported_currency");
    const plain = success(read(utf8(genericOfx.replace("<FI><ORG>Banque Exemple</ORG><FID>12345</FID></FI>", ""))));
    expect(plain.bank).toBe("OFX");
  });
});

describe("indy", () => {
  it("reads decimal point amounts and slash dates", () => {
    const result = success(read(utf8(indy)));
    expect(result.readerId).toBe("indy");
    expect(result.rows.map((row) => [row.date, row.amount, row.rawLabel])).toEqual([
      ["2026-11-15", -29, "Abonnement logiciel"],
      ["2026-11-27", -1234, "PRLV SEPA URSSAF ILE DE FRANCE"],
      ["2026-11-28", -15, "Frais bancaires"],
    ]);
    expect(result.endBalances).toEqual({});
  });

  it("reads the real Indy monthly statement CSV with metadata preamble, split credit/debit columns, and closing balance", () => {
    const result = success(read(utf8(indyStatement)));
    expect(result.readerId).toBe("indy");
    expect(result.bank).toBe("Indy");
    expect(result.periodStart).toBe("2026-11-01");
    expect(result.periodEnd).toBe("2026-11-30");
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-30", amount: 1650.25 });
    expect(result.warnings).toEqual([]);
    expect(result.rows.map((row) => [row.date, row.amount, row.rawLabel])).toEqual([
      ["2026-11-05", -49, "Hebergeur Cloud - Camille Exemple **1234"],
      ["2026-11-05", -0.75, "Card transaction in foreign currency"],
      ["2026-11-18", 1200, "Virement client Exemple"],
    ]);
  });

  it("warns when Indy statement rows do not reconcile with opening and closing balances", () => {
    const broken = indyStatement.replace("Solde de clôture;1 650,25", "Solde de clôture;1 700,00");
    const result = success(read(utf8(broken)));
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain("Écart");
  });

  it("reports empty for an Indy monthly statement with zero operations", () => {
    const emptyMonth = indyStatement.split("\n").slice(0, 15).join("\n");
    const result = read(utf8(emptyMonth));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("empty");
  });
});

describe("unknown format and mappings", () => {
  it("fails with headers and a sample", () => {
    const result = read(utf8(autreBanque));
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("unknown_format");
    expect(result.headers).toEqual(["Jour", "Opération", "Débit", "Crédit", "Solde"]);
    expect(result.sample).toHaveLength(3);
    expect(result.sample[0][0]).toBe("04.11.2026");
  });

  it("reads with a mapping using debit and credit columns", () => {
    const result = success(readStatement({ bytes: utf8(autreBanque), fileName: "x", mapping: MAPPING }, []));
    expect(result.readerId).toBe("csv-mapping");
    expect(result.bank).toBe("Autre banque");
    expect(result.rows.map((row) => row.amount)).toEqual([-18.9, 250, -37.6]);
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-21", amount: 1193.5 });
  });

  it("reuses a saved mapping and finds it by headers", () => {
    const headers = sniffCsv(utf8(autreBanque)).headers;
    expect(findMapping(headers, [MAPPING])).toBe(MAPPING);
    expect(findMapping(["Date", "Montant"], [MAPPING])).toBeNull();
    const result = success(read(utf8(autreBanque), [MAPPING]));
    expect(result.readerId).toBe("csv-mapping");
    expect(result.rows).toHaveLength(3);
  });

  it("prefers the most recently updated mapping", () => {
    const newer = { ...MAPPING, id: "m2", updatedAt: "2026-12-05T10:00:00Z" };
    expect(findMapping(["Jour", "Opération", "Débit", "Crédit", "Solde"], [MAPPING, newer])?.id).toBe("m2");
  });

  it("uses a single amount column and a currency column", () => {
    const text = "Date;Montant;Libellé perso;Dev\n01/11/2026;10,00;A;USD\n02/11/2026;5,00;B;SEK\n03/11/2026;1,00;C;EUR";
    const mapping: ColumnMapping = {
      ...MAPPING,
      dateFormat: "DD/MM/YYYY",
      columns: { ...MAPPING.columns, date: "Date", amount: "Montant", debit: null, credit: null, label: "Libellé perso", balance: null, currency: "Dev" },
    };
    const result = success(readStatement({ bytes: utf8(text), fileName: "x", mapping }, []));
    expect(result.rows.map((row) => row.currency)).toEqual(["USD", "EUR"]);
    expect(result.warnings).toEqual(["1 ligne ignorée : devise SEK non prise en charge."]);
  });

  it("fails on a mapping whose columns are missing", () => {
    const result = readStatement({ bytes: utf8("a;b\n1;2"), fileName: "x", mapping: MAPPING }, []);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("invalid_mapping");
  });
});

describe("failures", () => {
  it("reports an empty file", () => {
    const result = read(new Uint8Array());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("empty");
  });

  it("reports unsupported currencies for a whole bank file", () => {
    const text = [
      '"TransferWise ID","Date","Amount","Currency","Description","Payment Reference","Running Balance"',
      '"A","05-11-2026","-10.00","SEK","Shop","","90.00"',
    ].join("\n");
    const result = read(utf8(text));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("unsupported_currency");
  });

  it("warns about skipped unsupported rows", () => {
    const text = [
      '"TransferWise ID","Date","Amount","Currency","Description","Payment Reference","Running Balance"',
      '"A","05-11-2026","-10.00","SEK","Shop","","90.00"',
      '"B","06-11-2026","-10.00","EUR","Shop","","80.00"',
    ].join("\n");
    const result = success(read(utf8(text)));
    expect(result.rows).toHaveLength(1);
    expect(result.warnings).toEqual(["1 ligne ignorée : devise SEK non prise en charge."]);
  });
});
