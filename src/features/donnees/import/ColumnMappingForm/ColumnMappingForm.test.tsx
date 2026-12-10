import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../../../domain/statements/readers", () => ({
  sniffCsv: (_b: Uint8Array, encoding = "utf-8", delimiter = ";") => ({
    encoding, delimiter,
    headers: delimiter === "," ? ["Date", "Libellé", "Montant"] : ["Jour", "Opération", "Débit", "Crédit", "Solde"],
    sample: [["01.11.2026", "CB", "12,50", "", "100,00"]],
  }),
}));

import { ColumnMappingForm } from "./ColumnMappingForm";

describe("ColumnMappingForm", () => {
  it("labels every field and guesses the columns", () => {
    render(<ColumnMappingForm bytes={new Uint8Array()} message={null} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    for (const name of ["Banque", "Séparateur", "Encodage", "Séparateur décimal", "Format de date", "Colonne date", "Colonne montant", "Colonne débit", "Colonne crédit", "Colonne libellé", "Colonne contrepartie", "Colonne solde", "Devise"]) {
      expect(screen.getByLabelText(name)).toBeInTheDocument();
    }
    expect(screen.getByLabelText("Colonne date")).toHaveValue("Jour");
    expect(screen.getByLabelText("Colonne libellé")).toHaveValue("Opération");
    expect(screen.getByLabelText("Séparateur décimal")).toHaveValue(",");
  });
  it("requires a bank then submits the mapping", async () => {
    const onSubmit = vi.fn();
    render(<ColumnMappingForm bytes={new Uint8Array()} message={null} onSubmit={onSubmit} onCancel={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Lire le fichier" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Indique le nom de la banque.");
    await userEvent.type(screen.getByLabelText("Banque"), "Autre");
    await userEvent.selectOptions(screen.getByLabelText("Format de date"), "DD.MM.YYYY");
    await userEvent.click(screen.getByRole("button", { name: "Lire le fichier" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ bank: "Autre", dateFormat: "DD.MM.YYYY", columns: expect.objectContaining({ date: "Jour", debit: "Débit", credit: "Crédit", amount: null }) }));
  });
  it("resets columns that disappear when the delimiter changes", async () => {
    render(<ColumnMappingForm bytes={new Uint8Array()} message={null} onSubmit={vi.fn()} onCancel={vi.fn()} />);
    await userEvent.selectOptions(screen.getByLabelText("Séparateur"), ",");
    expect(screen.getByLabelText("Colonne date")).toHaveValue("Date");
    expect(screen.getByLabelText("Colonne libellé")).toHaveValue("Libellé");
    expect(screen.getByLabelText("Colonne débit")).toHaveValue("");
  });
  it("shows a read failure message", () => {
    render(<ColumnMappingForm bytes={new Uint8Array()} message="Colonne introuvable." onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Colonne introuvable.");
  });
});
