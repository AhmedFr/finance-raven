import { describe, expect, it } from "vitest";
import lclSgml from "../../../../fixtures/releves/lcl-2026-11.ofx?raw";
import genericXml from "../../../../fixtures/releves/releve-generique-2026-11.ofx?raw";
import { isOfx, parseOfx } from "./parseOfx";

describe("parseOfx", () => {
  it("reads an SGML v1 file", () => {
    const doc = parseOfx(lclSgml);
    expect(isOfx(lclSgml)).toBe(true);
    expect(doc.org).toBe("LCL");
    const [statement] = doc.statements;
    expect(statement.bankId).toBe("30002");
    expect(statement.currency).toBe("EUR");
    expect(statement.periodStart).toBe("2026-11-01");
    expect(statement.periodEnd).toBe("2026-11-30");
    expect(statement.ledger).toEqual({ amount: 1543, date: "2026-11-22" });
    expect(statement.transactions).toHaveLength(4);
    expect(statement.transactions[0]).toMatchObject({
      date: "2026-11-05",
      amount: -850,
      name: "PRLV SEPA LOYER",
      fitid: "2026110501",
    });
  });

  it("reads an XML v2 file with entities, memo and a decimal comma", () => {
    const doc = parseOfx(genericXml);
    expect(doc.org).toBe("Banque Exemple");
    const [statement] = doc.statements;
    expect(statement.transactions.map((tx) => tx.amount)).toEqual([-23.5, 480, -12]);
    expect(statement.transactions[1]).toMatchObject({ name: "Dupont & Fils", memo: "Facture 2026-14" });
    expect(statement.ledger?.amount).toBe(2444.5);
  });

  it("skips a transaction without TRNAMT and counts it", () => {
    const doc = parseOfx(
      "<OFX><STMTRS><CURDEF>EUR<STMTTRN><DTPOSTED>20261104<FITID>1<TRNAMT>-5.00<NAME>ok</STMTTRN><STMTTRN><DTPOSTED>20261104<FITID>2<NAME>noamt</STMTTRN></STMTRS></OFX>",
    );
    expect(doc.statements[0].transactions.map((tx) => tx.fitid)).toEqual(["1"]);
    expect(doc.skipped).toBe(1);
  });

  it.each([
    ["-1.234,50", -1234.5],
    ["-1,234.50", -1234.5],
    ["-12,5", -12.5],
    ["-12.5", -12.5],
  ])("reads the TRNAMT %s", (value, expected) => {
    const doc = parseOfx(`<OFX><STMTRS><STMTTRN><DTPOSTED>20261104<TRNAMT>${value}<NAME>x</STMTTRN></STMTRS></OFX>`);
    expect(doc.statements[0].transactions[0].amount).toBe(expected);
  });

  it("does not take plain CSV for OFX", () => {
    expect(isOfx("Date;Montant\n1;2")).toBe(false);
  });
});
