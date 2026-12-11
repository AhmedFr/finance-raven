import { describe, expect, it } from "vitest";
import type { PdfPage, PdfTextItem } from "../pdf";
import { isPdf } from "../pdf";
import { buildMinimalPdf } from "../pdf/testing/buildMinimalPdf";
import { isLclPdfPages, readLclPdf } from "./lclPdf";
import { readStatementFile } from "./readStatementFile";

function item(x: number, y: number, text: string, width = text.length * 5): PdfTextItem {
  return { x, y, width, text };
}

function tableHeader(y: number): PdfTextItem[] {
  return [
    item(41.6, y, "DATE", 24.5),
    item(197.1, y, "LIBELLE", 37.5),
    item(364.8, y, "VALEUR", 37),
    item(432.8, y, "DEBIT", 27),
    item(504.4, y, "CREDIT", 33.5),
  ];
}

function debitAmount(y: number, amount: string): PdfTextItem {
  const width = amount.length * 5;
  return item(480.6 - width, y, amount, width);
}

function creditAmount(y: number, amount: string): PdfTextItem {
  const width = amount.length * 5;
  return item(558.5 - width, y, amount, width);
}

function samplePages(): PdfPage[] {
  return [
    {
      pageNumber: 1,
      width: 612,
      height: 864,
      items: [
        item(131.8, 797.8, "RELEVE DE COMPTE"),
        item(385.2, 766.7, "du 03.10.2026 au 02.11.2026 - N 101"),
        item(38.9, 730.8, "CREDIT LYONNAIS"),
        item(44.9, 551.5, "BIC : CRLYFRPP"),
        item(44.9, 416.7, "ECRITURES DE LA PERIODE"),
        ...tableHeader(392.8),
        item(41.9, 368.9, "02.10", 22.5),
        item(286.1, 368.9, "ANCIEN SOLDE", 68),
        creditAmount(368.9, "200,00"),
        item(42.5, 345.0, "05.10", 22.5),
        item(74.9, 345.0, "VIR INST CLIENT ALPHA", 110),
        item(365.7, 345.0, "05.10.26", 35),
        creditAmount(345.0, "1 500,00"),
        item(80.9, 333.0, "LIBELLE:Facture 2026-10", 120),
        item(80.9, 321.1, "REF.CLIENT:abc123", 100),
        item(80.9, 309.2, "NATURE DU PAIEMENT:MP2P", 110),
        item(42.5, 297.2, "10.10", 22.5),
        item(74.9, 297.2, "CB SUPERMARCHE NORD 09/10/26", 130),
        item(365.7, 297.2, "10.10.26", 35),
        debitAmount(297.2, "45,50"),
        item(556.8, 297.2, ".", 2.5),
        item(568.8, 62.5, "K6EXTP33", 29.7),
        item(524.0, 37.0, "Page 1 / 3", 36.5),
        item(35.9, 25.0, "Crédit Lyonnais-SA au capital de 2 037 713 591 euros", 400),
      ],
    },
    {
      pageNumber: 2,
      width: 612,
      height: 864,
      items: [
        item(131.8, 797.8, "RELEVE DE COMPTE"),
        item(385.2, 766.7, "du 03.10.2026 au 02.11.2026 - N 101"),
        ...tableHeader(671.0),
        item(92.9, 647.1, "SOLDE INTERMEDIAIRE A FIN OCTOBRE", 178),
        creditAmount(647.1, "1 654,50"),
        item(42.5, 623.2, "02.11", 22.5),
        item(74.9, 623.2, "PRLV SEPA FOURNISSEUR ENERGIE", 140),
        item(365.7, 623.2, "02.11.26", 35),
        debitAmount(623.2, "54,50"),
        item(80.9, 611.3, "ID.CREANCIER:FR00ZZZ000001", 120),
        item(80.9, 599.3, "REF.MANDAT:RUM0001", 110),
        item(316.5, 575.4, "TOTAUX", 37),
        debitAmount(575.4, "100,00"),
        creditAmount(575.4, "1 700,00"),
        item(41.9, 551.5, "02.11", 22.5),
        item(273.5, 551.5, "SOLDE EN EUROS", 80.5),
        creditAmount(551.5, "1 600,00"),
        item(524.0, 37.0, "Page 2 / 3", 36.5),
      ],
    },
    {
      pageNumber: 3,
      width: 612,
      height: 864,
      items: [
        item(131.8, 797.8, "RELEVE DE COMPTE"),
        item(41.9, 408.0, "Récapitulatif des frais perçus : du 01/09/2026 au 30/09/2026", 280),
        item(429.8, 408.0, "DEBIT", 27),
        item(504.4, 408.0, "CREDIT", 33.5),
        item(41.9, 384.1, "CARTES ET ESPECES", 95),
        debitAmount(384.1, "4,00"),
        item(524.0, 37.0, "Page 3 / 3", 36.5),
      ],
    },
  ];
}

describe("lclPdf", () => {
  it("parses multi-page LCL statements, ignores intermediate balances and fee pages, and checks balance", () => {
    const pages = samplePages();
    expect(isLclPdfPages(pages)).toBe(true);
    const result = readLclPdf(pages);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.readerId).toBe("lcl-pdf");
    expect(result.bank).toBe("LCL");
    expect(result.periodStart).toBe("2026-10-03");
    expect(result.periodEnd).toBe("2026-11-02");
    expect(result.warnings).toEqual([]);
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-02", amount: 1600 });
    expect(result.rows).toEqual([
      {
        date: "2026-10-05",
        amount: 1500,
        currency: "EUR",
        rawLabel: "VIR INST CLIENT ALPHA - Facture 2026-10",
        counterparty: null,
        balanceAfter: null,
      },
      {
        date: "2026-10-10",
        amount: -45.5,
        currency: "EUR",
        rawLabel: "CB SUPERMARCHE NORD 09/10/26",
        counterparty: null,
        balanceAfter: null,
      },
      {
        date: "2026-11-02",
        amount: -54.5,
        currency: "EUR",
        rawLabel: "PRLV SEPA FOURNISSEUR ENERGIE",
        counterparty: null,
        balanceAfter: null,
      },
    ]);
  });

  it("resolves year rollover across December and January and negative overdraft balances", () => {
    const pages: PdfPage[] = [
      {
        pageNumber: 1,
        width: 612,
        height: 864,
        items: [
          item(131.8, 797.8, "RELEVE DE COMPTE"),
          item(385.2, 766.7, "du 03.12.2025 au 02.01.2026 - N 102"),
          item(38.9, 730.8, "CREDIT LYONNAIS"),
          ...tableHeader(392.8),
          item(41.9, 368.9, "02.12", 22.5),
          item(286.1, 368.9, "ANCIEN SOLDE", 68),
          debitAmount(368.9, "50,00"),
          item(42.5, 345.0, "20.12", 22.5),
          item(74.9, 345.0, "CB LIBRAIRIE 19/12/25", 110),
          item(365.7, 345.0, "20.12.25", 35),
          debitAmount(345.0, "25,00"),
          item(42.5, 320.0, "02.01", 22.5),
          item(74.9, 320.0, "VIR REMBOURSEMENT", 110),
          item(365.7, 320.0, "02.01.26", 35),
          creditAmount(320.0, "40,00"),
          item(41.9, 290.0, "02.01", 22.5),
          item(273.5, 290.0, "SOLDE EN EUROS", 80.5),
          debitAmount(290.0, "35,00"),
        ],
      },
    ];
    const result = readLclPdf(pages);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.rows.map((r) => [r.date, r.amount])).toEqual([
      ["2025-12-20", -25],
      ["2026-01-02", 40],
    ]);
    expect(result.endBalances.EUR).toEqual({ date: "2026-01-02", amount: -35 });
    expect(result.warnings).toEqual([]);
  });

  it("warns when parsed rows do not reconcile with opening and closing balances", () => {
    const pages = samplePages();
    const page2 = pages[1];
    page2.items = page2.items.map((it) => (it.text === "1 600,00" ? creditAmount(it.y, "1 699,00") : it));
    const result = readLclPdf(pages);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain("Écart");
  });

  it("rejects non-LCL PDFs cleanly without opening CSV mapping", () => {
    const pages: PdfPage[] = [{ pageNumber: 1, width: 612, height: 864, items: [item(40, 700, "Facture quelconque")] }];
    const result = readLclPdf(pages);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toBe("unreadable");
  });

  it("reads a real binary PDF end to end via readStatementFile without mutating input bytes", async () => {
    const bytes = buildMinimalPdf([
      [
        item(131.8, 797.8, "RELEVE DE COMPTE"),
        item(385.2, 766.7, "du 03.11.2026 au 02.12.2026 - N 103"),
        item(38.9, 730.8, "CREDIT LYONNAIS"),
        ...tableHeader(392.8),
        item(41.9, 368.9, "02.11"),
        item(286.1, 368.9, "ANCIEN SOLDE"),
        item(530.0, 368.9, "100,00"),
        item(42.5, 345.0, "05.11"),
        item(74.9, 345.0, "CB BOULANGERIE CENTRE 04/11/26"),
        item(365.7, 345.0, "05.11.26"),
        item(455.0, 345.0, "12,40"),
        item(42.5, 320.0, "12.11"),
        item(74.9, 320.0, "VIR INST VIREMENT INTERNE"),
        item(365.7, 320.0, "12.11.26"),
        item(525.0, 320.0, "1 500,00"),
        item(41.9, 290.0, "02.12"),
        item(273.5, 290.0, "SOLDE EN EUROS"),
        item(525.0, 290.0, "1 587,60"),
      ],
    ]);
    expect(isPdf(bytes)).toBe(true);
    const originalLength = bytes.length;
    const result = await readStatementFile({ bytes, fileName: "lcl-2026-11.pdf", mapping: null }, []);
    expect(bytes.length).toBe(originalLength);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.readerId).toBe("lcl-pdf");
    expect(result.rows).toHaveLength(2);
    expect(result.warnings).toEqual([]);
    expect(result.endBalances.EUR).toEqual({ date: "2026-12-02", amount: 1587.6 });
  });
});
