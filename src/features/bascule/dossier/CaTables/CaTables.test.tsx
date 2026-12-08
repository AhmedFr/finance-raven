import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { CaRow } from "../../../../domain/dossier/dossier.types";
import { CaTables } from "./CaTables";

const rows: CaRow[] = [
  { year: 2026, sourceId: "a", sourceName: "Acme Inc.", currency: "USD", kind: "real", amount: 3000, eur: 2610 },
  { year: 2026, sourceId: "a", sourceName: "Acme Inc.", currency: "USD", kind: "projected", amount: 1000, eur: 870 },
  { year: 2027, sourceId: "s", sourceName: "Studio Nord", currency: "EUR", kind: "planned", amount: 500, eur: 500 },
];

describe("CaTables", () => {
  it("renders one table per year with a kind tag per row", () => {
    render(<CaTables rows={rows} />);
    const y2026 = screen.getByRole("region", { name: "CA 2026" });
    expect(within(y2026).getByText("Réel")).toBeInTheDocument();
    expect(within(y2026).getByText("Projeté")).toBeInTheDocument();
    expect(within(y2026).getAllByRole("row")).toHaveLength(3);
    expect(within(screen.getByRole("region", { name: "CA 2027" })).getByText("Prévu")).toBeInTheDocument();
  });

  it("shows the year total in EUR", () => {
    render(<CaTables rows={rows} />);
    expect(within(screen.getByRole("region", { name: "CA 2026" })).getAllByText(/3[\s  ]480/).length).toBeGreaterThan(0);
  });

  it("explains when there is nothing to show", () => {
    render(<CaTables rows={[]} />);
    expect(screen.getByText("Aucun encaissement ni projection pour le moment.")).toBeInTheDocument();
  });
});
