import { describe, expect, it } from "vitest";
import type { PdfPage, PdfTextItem } from "../pdf";
import { buildMinimalPdf } from "../pdf/testing/buildMinimalPdf";
import { readStatementFile } from "./readStatementFile";
import { isTradeRepublicPdfPages, readTradeRepublicPdf } from "./tradeRepublicPdf";

function item(x: number, y: number, text: string, width = text.length * 5): PdfTextItem {
  return { x, y, width, text };
}

function tableHeader(y: number): PdfTextItem[] {
  return [
    item(409.0, y + 2.9, "ENTRÉE", 19.6),
    item(449.8, y + 2.9, "SORTIE", 18.8),
    item(74.4, y, "DATE", 13.8),
    item(111.7, y, "TYPE", 13.2),
    item(161.2, y, "DESCRIPTION", 35.2),
    item(502.1, y, "SOLDE", 17.3),
    item(409.0, y - 3.0, "D'ARGENT", 26.5),
    item(449.8, y - 3.0, "D'ARGENT", 26.5),
  ];
}

function samplePages(): PdfPage[] {
  return [
    {
      pageNumber: 1,
      width: 595,
      height: 842,
      items: [
        item(73.7, 732.7, "TRADE REPUBLIC BANK GMBH, BRANCH FRANCE"),
        item(387.0, 697.1, "DATE"),
        item(425.6, 697.1, "01 janv. 2026 - 10 déc. 2026"),
        item(73.7, 629.9, "SYNTHÈSE DU RELEVÉ DE COMPTE"),
        item(74.4, 596.3, "PRODUIT"),
        item(161.4, 596.3, "SOLDE DÉBUT DE PÉRIODE"),
        item(271.5, 596.3, "ENTRÉE D'ARGENT"),
        item(349.4, 596.3, "SORTIE D'ARGENT"),
        item(462.1, 596.3, "SOLDE FIN DE PÉRIODE"),
        item(74.4, 580.1, "Compte courant"),
        item(161.4, 580.1, "0,00 €"),
        item(271.5, 580.1, "500,50 €"),
        item(349.4, 580.1, "200,00 €"),
        item(500.0, 580.1, "300,50 €"),
        item(73.7, 520.1, "TRANSACTIONS"),
        ...tableHeader(491.9),
        item(74.4, 472.7, "12 mai"),
        item(161.2, 472.7, "Incoming transfer from Camille Exemple"),
        item(111.7, 468.9, "Virement"),
        item(409.0, 468.9, "500,00 €"),
        item(489.9, 468.9, "500,00 €"),
        item(74.4, 465.1, "2026"),
        item(161.2, 465.1, "(FR7600000000000000000000000)"),
        item(74.4, 441.0, "15 juin"),
        item(111.7, 441.0, "Exécution"),
        item(161.2, 437.2, "Buy trade FR0000000001 ACME CORP, quantity: 2"),
        item(449.8, 437.2, "200,00 €"),
        item(489.8, 437.2, "300,00 €"),
        item(74.4, 433.4, "2026"),
        item(111.7, 433.4, "d'ordre"),
        item(73.0, 78.2, "Trade Republic Bank GmbH, Branch France"),
        item(486.9, 28.2, "Page 1 de 2"),
      ],
    },
    {
      pageNumber: 2,
      width: 595,
      height: 842,
      items: [
        item(73.7, 732.2, "TRADE REPUBLIC BANK GMBH, BRANCH FRANCE"),
        ...tableHeader(681.2),
        item(74.4, 662.0, "26 août"),
        item(111.7, 658.2, "Rendement"),
        item(161.2, 658.2, "Cash Dividend for ISIN FR0000000001"),
        item(409.0, 658.2, "0,50 €"),
        item(489.9, 658.2, "300,50 €"),
        item(74.4, 654.5, "2026"),
        item(73.7, 476.1, "APERÇU DU SOLDE"),
        item(74.4, 418.5, "HSBC"),
        item(500.0, 418.5, "300,50 €"),
        item(486.9, 28.2, "Page 2 de 2"),
      ],
    },
  ];
}

describe("tradeRepublicPdf", () => {
  it("parses multi-page Trade Republic statements with split dates, balances, and summary check", () => {
    const pages = samplePages();
    expect(isTradeRepublicPdfPages(pages)).toBe(true);
    const result = readTradeRepublicPdf(pages);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.readerId).toBe("trade-republic-pdf");
    expect(result.bank).toBe("Trade Republic");
    expect(result.periodStart).toBe("2026-01-01");
    expect(result.periodEnd).toBe("2026-12-10");
    expect(result.endBalances.EUR).toEqual({ date: "2026-12-10", amount: 300.5 });
    expect(result.warnings).toEqual([]);
    expect(result.rows).toEqual([
      {
        date: "2026-05-12",
        amount: 500,
        currency: "EUR",
        rawLabel: "Incoming transfer from Camille Exemple (FR7600000000000000000000000)",
        counterparty: null,
        balanceAfter: 500,
      },
      {
        date: "2026-06-15",
        amount: -200,
        currency: "EUR",
        rawLabel: "Buy trade FR0000000001 ACME CORP, quantity: 2",
        counterparty: null,
        balanceAfter: 300,
      },
      {
        date: "2026-08-26",
        amount: 0.5,
        currency: "EUR",
        rawLabel: "Cash Dividend for ISIN FR0000000001",
        counterparty: null,
        balanceAfter: 300.5,
      },
    ]);
  });

  it("warns when rows do not reconcile with summary opening and closing balances", () => {
    const pages = samplePages();
    pages[0].items = pages[0].items.map((it) => (it.text === "300,50 €" ? { ...it, text: "350,00 €" } : it));
    const result = readTradeRepublicPdf(pages);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain("Écart");
  });

  it("reads a real binary Trade Republic PDF end to end via readStatementFile", async () => {
    const bytes = buildMinimalPdf(
      [
        [
          item(73.7, 732.7, "TRADE REPUBLIC BANK GMBH, BRANCH FRANCE"),
          item(387.0, 697.1, "DATE"),
          item(425.6, 697.1, "01 nov. 2026 - 30 nov. 2026"),
          item(74.4, 596.3, "SOLDE DEBUT DE PERIODE"),
          item(161.4, 580.1, "0,00"),
          item(500.0, 580.1, "250,00"),
          item(409.0, 494.8, "ENTREE"),
          item(449.8, 494.8, "SORTIE"),
          item(74.4, 491.9, "DATE"),
          item(111.7, 491.9, "TYPE"),
          item(161.2, 491.9, "DESCRIPTION"),
          item(502.1, 491.9, "SOLDE"),
          item(74.4, 472.7, "05 nov."),
          item(111.7, 468.9, "Virement"),
          item(161.2, 468.9, "Incoming transfer from Camille Exemple"),
          item(409.0, 468.9, "300,00"),
          item(490.0, 468.9, "300,00"),
          item(74.4, 465.1, "2026"),
          item(74.4, 441.0, "20 nov."),
          item(111.7, 437.2, "Execution"),
          item(161.2, 437.2, "Buy trade FR0000000001 ACME CORP, quantity: 1"),
          item(449.8, 437.2, "50,00"),
          item(490.0, 437.2, "250,00"),
          item(74.4, 433.4, "2026"),
        ],
      ],
      6,
    );
    const result = await readStatementFile({ bytes, fileName: "statement.pdf", mapping: null }, []);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.readerId).toBe("trade-republic-pdf");
    expect(result.bank).toBe("Trade Republic");
    expect(result.rows).toHaveLength(2);
    expect(result.warnings).toEqual([]);
    expect(result.endBalances.EUR).toEqual({ date: "2026-11-30", amount: 250 });
  });
});
