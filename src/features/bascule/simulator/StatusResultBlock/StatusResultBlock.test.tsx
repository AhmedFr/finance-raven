import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { StatusResult } from "../../../../domain/statuses/statuses.types";
import { StatusResultBlock } from "./StatusResultBlock";

const result: StatusResult = {
  option: "sasu_is", label: "SASU à l'IS", available: true, warnings: ["Aucun salaire : aucun trimestre validé."],
  netInPocket: { low: 30000, mid: 35000, high: 40000 }, leftInCompany: { low: 0, mid: 8000, high: 9000 },
  remuneration: 0, dividends: 20000, cotisations: 5000, incomeTax: 3000, corporateTax: 4000, dividendTax: 2000,
  fixedCosts: 1500, retirementQuarters: 0, assumptions: [],
};

const renderBlock = (r: StatusResult) => render(<ul><StatusResultBlock result={r}><p>Répartition</p></StatusResultBlock></ul>);

describe("StatusResultBlock", () => {
  it("shows the net range with its mid value and every figure", () => {
    renderBlock(result);
    const block = screen.getByTestId("status-result-sasu_is");
    for (const label of ["Net dans ta poche", "Laissé dans la société", "Cotisations", "Impôt sur le revenu", "Impôt sur les sociétés", "Impôt sur les dividendes", "Coûts fixes", "Trimestres de retraite validés"]) {
      expect(within(block).getByText(label)).toBeInTheDocument();
    }
    expect(block).toHaveTextContent(/35\s?000/);
    expect(block).toHaveTextContent(/30\s?000.*à.*40\s?000/);
  });
  it("warns when no retirement quarter is validated and lists warnings", () => {
    renderBlock(result);
    expect(screen.getByText("Aucun trimestre validé")).toBeInTheDocument();
    expect(screen.getByText("Aucun salaire : aucun trimestre validé.")).toBeInTheDocument();
  });
  it("shows the quarter count when positive and renders its extra content", () => {
    renderBlock({ ...result, retirementQuarters: 4, warnings: [] });
    expect(screen.queryByText("Aucun trimestre validé")).toBeNull();
    expect(screen.getByText("Répartition")).toBeInTheDocument();
  });
  it("only shows warnings when the option is unavailable", () => {
    renderBlock({ ...result, available: false });
    expect(screen.getByText("Indisponible")).toBeInTheDocument();
    expect(screen.queryByText("Net dans ta poche")).toBeNull();
  });
});
