import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { UpcomingChange } from "../../../domain/expenses/expenses.types";
import { UpcomingChanges } from "./UpcomingChanges";

const price = (id: string, from: string, amount: number) => ({ id, from, amount, currency: "EUR" as const, period: "mensuel" as const, planLabel: null });
const changes: UpcomingChange[] = [
  { kind: "price", subscriptionId: "s1", label: "Stockage", date: "2026-07-01", effectiveDate: "2026-07-01", previous: price("a", "2026-01-01", 10), next: price("b", "2026-07-01", 20) },
  { kind: "cancel", subscriptionId: "s2", label: "Streaming", date: "2026-08-31", effectiveDate: "2026-09-01", previous: price("c", "2026-01-01", 8) },
];

describe("UpcomingChanges", () => {
  it("lists one item per change", () => {
    render(<UpcomingChanges changes={changes} />);
    expect(screen.getByRole("heading", { name: "Changements à venir" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Changements à venir" })).toBeInTheDocument();
    const items = screen.getAllByTestId("upcoming-change");
    expect(items).toHaveLength(2);
    expect(items[0].textContent?.replace(/\s/g, " ")).toContain("10 € / mois vers 20 € / mois");
    expect(items[1].textContent).toContain("fin le");
  });
  it("shows an empty text", () => {
    render(<UpcomingChanges changes={[]} />);
    expect(screen.getByText("Aucun changement prévu.")).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
  });
});
