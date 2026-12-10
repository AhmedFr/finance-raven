import { describe, expect, it } from "vitest";
import { decodeBytes, decodeWithEncoding } from "./decodeBytes";
import { parseAmount } from "./parseAmount";
import { parseCsv } from "./parseCsv";
import { parseDate, parseDateAny } from "./parseDate";
import { sniffDelimiter } from "./sniffDelimiter";
import { encodeWindows1252 } from "./testing/encodeWindows1252";

describe("decodeBytes", () => {
  it("reads utf-8 and strips the BOM", () => {
    const bytes = new TextEncoder().encode("﻿Libellé");
    expect(decodeBytes(bytes)).toBe("Libellé");
  });

  it("falls back to windows-1252 when utf-8 is invalid", () => {
    const decoded = decodeWithEncoding(encodeWindows1252("Libellé €"));
    expect(decoded).toEqual({ text: "Libellé €", encoding: "windows-1252" });
  });

  it("honours an explicit encoding", () => {
    expect(decodeBytes(encodeWindows1252("é"), "windows-1252")).toBe("é");
  });
});

describe("parseCsv", () => {
  it("handles quotes, escaped quotes, embedded delimiters and CRLF", () => {
    const rows = parseCsv('a;"b;c";"d ""q"""\r\n1;2;3\r\n\r\n', ";");
    expect(rows).toEqual([
      ["a", "b;c", 'd "q"'],
      ["1", "2", "3"],
    ]);
  });

  it("keeps empty cells and multi-line quoted cells", () => {
    expect(parseCsv('a,,"x\ny"', ",")).toEqual([["a", "", "x\ny"]]);
  });
});

describe("sniffDelimiter", () => {
  it("picks the delimiter outside quotes", () => {
    expect(sniffDelimiter('"a,b";c;d')).toBe(";");
    expect(sniffDelimiter("a,b,c")).toBe(",");
    expect(sniffDelimiter("a\tb")).toBe("\t");
  });
});

describe("parseAmount", () => {
  it.each([
    ["1 234,56", ",", 1234.56],
    ["1 234,56", ",", 1234.56],
    ["1 234,56 €", ",", 1234.56],
    ["1,234.56", ".", 1234.56],
    ["-12.5", ".", -12.5],
    ["−12,50", ",", -12.5],
    ["12,50-", ",", -12.5],
    ["(45.00)", ".", -45],
    ["$ 3,000.00", ".", 3000],
    ["+7,1", ",", 7.1],
    ["1.234,56", ",", 1234.56],
    ["1234.56", ",", 1234.56],
    ["12.5", ",", 12.5],
    ["1.234", ",", 1234],
    ["1.234.567", ",", 1234567],
  ] as const)("reads %s", (text, decimal, expected) => {
    expect(parseAmount(text, decimal)).toBe(expected);
  });

  it("rejects text that is not an amount", () => {
    expect(parseAmount("", ",")).toBeNull();
    expect(parseAmount("abc", ".")).toBeNull();
    expect(parseAmount("1.2.3", ".")).toBeNull();
  });
});

describe("parseDate", () => {
  it.each([
    ["03/11/2026", "DD/MM/YYYY"],
    ["03-11-2026", "DD-MM-YYYY"],
    ["03.11.2026", "DD.MM.YYYY"],
    ["2026-11-03", "YYYY-MM-DD"],
    ["2026-11-03 08:15:00", "YYYY-MM-DD"],
    ["11/03/2026", "MM/DD/YYYY"],
  ] as const)("reads %s as %s", (text, format) => {
    expect(parseDate(text, format)).toBe("2026-11-03");
  });

  it("rejects impossible dates and wrong formats", () => {
    expect(parseDate("31/02/2026", "DD/MM/YYYY")).toBeNull();
    expect(parseDate("2026-11-03", "DD/MM/YYYY")).toBeNull();
  });

  it("detects a common format automatically", () => {
    expect(parseDateAny("15/11/2026")).toBe("2026-11-15");
    expect(parseDateAny("2026-11-15")).toBe("2026-11-15");
    expect(parseDateAny("nope")).toBeNull();
  });
});
