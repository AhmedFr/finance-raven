import { describe, expect, it } from "vitest";
import { csvCell, csvNumber, toCsv } from "./csv";

describe("csvCell", () => {
  it("leaves plain text alone", () => {
    expect(csvCell("Studio Nord")).toBe("Studio Nord");
  });

  it("quotes separators, quotes and line breaks (RFC 4180)", () => {
    expect(csvCell("a;b")).toBe('"a;b"');
    expect(csvCell('dit "oui"')).toBe('"dit ""oui"""');
    expect(csvCell("ligne 1\nligne 2")).toBe('"ligne 1\nligne 2"');
  });

  it("keeps commas unquoted because the separator is a semicolon", () => {
    expect(csvCell("un, deux")).toBe("un, deux");
  });

  it("defuses spreadsheet formulas typed by the user", () => {
    expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvCell("@cmd")).toBe("'@cmd");
  });

  it("writes numbers with a decimal comma and empty cells for null", () => {
    expect(csvCell(1234.5)).toBe("1234,5");
    expect(csvCell(-12)).toBe("-12");
    expect(csvCell(null)).toBe("");
  });
});

describe("csvNumber", () => {
  it("rounds to cents and ignores non finite values", () => {
    expect(csvNumber(0.1 + 0.2)).toBe("0,3");
    expect(csvNumber(10.456)).toBe("10,46");
    expect(csvNumber(Number.NaN)).toBe("");
  });
});

describe("toCsv", () => {
  it("starts with a BOM, joins with semicolons and ends rows with CRLF", () => {
    const text = toCsv([["Nom", "Montant"], ["Acme Inc.", 12.5]]);
    expect(text.charCodeAt(0)).toBe(0xfeff);
    expect(text.slice(1)).toBe("Nom;Montant\r\nAcme Inc.;12,5\r\n");
  });
});
