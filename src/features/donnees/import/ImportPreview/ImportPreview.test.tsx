import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ImportPreview } from "./ImportPreview";
import { PLAN_FIXTURE } from "./ImportPreview.fixtures";

describe("ImportPreview", () => {
  it("shows counts, period, end balance and rows", () => {
    render(<ImportPreview plan={PLAN_FIXTURE} currency="EUR" />);
    expect(screen.getByTestId("preview-new")).toHaveTextContent("2 nouvelles transactions");
    expect(screen.getByTestId("preview-duplicates")).toHaveTextContent("1 déjà importées");
    expect(screen.getByTestId("preview-transfers")).toHaveTextContent("1 virements internes");
    expect(screen.getByTestId("import-preview").textContent).toContain("Période : 3 nov. 2026 au 25 nov. 2026");
    expect(screen.getByTestId("import-preview").textContent).toMatch(/Solde final : 1\s987,50\s€ au 25 nov\. 2026/);
    expect(screen.getAllByRole("listitem").length).toBe(3 + 3);
  });
  it("omits the end balance when the file has none", () => {
    render(<ImportPreview plan={{ ...PLAN_FIXTURE, balances: [] }} currency="EUR" />);
    expect(screen.queryByText(/Solde final/)).not.toBeInTheDocument();
  });
});
