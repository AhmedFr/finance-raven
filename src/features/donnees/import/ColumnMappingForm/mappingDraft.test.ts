import { describe, expect, it } from "vitest";
import { resetMissingColumns, draftToMapping, emptyDraft, guessColumn, guessDateFormat, guessDecimal, validateDraft } from "./mappingDraft";

const headers = ["Jour", "Opération", "Débit", "Crédit", "Solde"];

describe("mappingDraft", () => {
  it("guesses columns from French headers", () => {
    expect(guessColumn(headers, "date")).toBe("Jour");
    expect(guessColumn(headers, "label")).toBe("Opération");
    expect(guessColumn(headers, "debit")).toBe("Débit");
    expect(guessColumn(headers, "credit")).toBe("Crédit");
    expect(guessColumn(headers, "balance")).toBe("Solde");
    expect(guessColumn(headers, "amount")).toBe("");
  });
  it("guesses the decimal separator from the sample", () => {
    expect(guessDecimal([["12,50", "x"], ["3,00"]])).toBe(",");
    expect(guessDecimal([["12.50"]])).toBe(".");
  });
  it("guesses the date format from the first date cell", () => {
    expect(guessDateFormat(headers, [["04.11.2026", "x"]], "Jour")).toBe("DD.MM.YYYY");
    expect(guessDateFormat(["d"], [["2026-11-04"]], "d")).toBe("YYYY-MM-DD");
    expect(guessDateFormat(["d"], [["04-11-2026"]], "d")).toBe("DD-MM-YYYY");
    expect(guessDateFormat(["d"], [["04/11/2026"]], "d")).toBe("DD/MM/YYYY");
    expect(guessDateFormat(["d"], [], "missing")).toBe("DD/MM/YYYY");
  });
  it("validates required columns", () => {
    const d = emptyDraft();
    expect(validateDraft(d)).toBe("Indique le nom de la banque.");
    expect(validateDraft({ ...d, bank: "B" })).toBe("Choisis la colonne de la date.");
    expect(validateDraft({ ...d, bank: "B", date: "Jour" })).toBe("Choisis la colonne du libellé.");
    expect(validateDraft({ ...d, bank: "B", date: "Jour", label: "L" })).toMatch(/montant/);
    expect(validateDraft({ ...d, bank: "B", date: "Jour", label: "L", debit: "D" })).toBeNull();
  });
  it("builds a mapping with null for empty optional columns", () => {
    const m = draftToMapping({ ...emptyDraft(), bank: " Autre ", date: "Jour", label: "Op", debit: "D", credit: "C" }, "m1", new Date("2026-12-10T10:00:00Z"));
    expect(m).toMatchObject({ id: "m1", bank: "Autre", columns: { amount: null, debit: "D", credit: "C", balance: null, counterparty: null, currency: null }, updatedAt: "2026-12-10T10:00:00.000Z" });
  });
});

describe("columns versus headers", () => {
  it("rejects a column that is not in the headers", () => {
    const d = { ...emptyDraft(), bank: "X", date: "Vieux", label: "Opération", amount: "Montant" };
    expect(validateDraft(d, ["Jour", "Opération", "Montant"])).toBe("Choisis des colonnes présentes dans le fichier.");
    expect(validateDraft({ ...d, date: "Jour" }, ["Jour", "Opération", "Montant"])).toBeNull();
  });
  it("resets columns that left the headers and keeps the others", () => {
    const d = { ...emptyDraft(), date: "Vieux", label: "Opération", amount: "Montant" };
    const next = resetMissingColumns(d, ["Jour", "Opération", "Montant"], [["2026-11-01", "CB", "1"]]);
    expect(next.date).toBe("Jour");
    expect(next.label).toBe("Opération");
    expect(next.dateFormat).toBe("YYYY-MM-DD");
  });
});
