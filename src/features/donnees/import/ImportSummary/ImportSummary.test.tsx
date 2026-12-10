import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ImportSummary } from "./ImportSummary";

describe("ImportSummary", () => {
  it("shows the totals and the follow-up actions", async () => {
    const onRestart = vi.fn();
    render(<MemoryRouter><ImportSummary totals={{ inserted: 4, duplicates: 2, transfers: 1 }} onRestart={onRestart} /></MemoryRouter>);
    const summary = screen.getByTestId("import-summary");
    expect(summary).toHaveTextContent("4 transactions ajoutées");
    expect(summary).toHaveTextContent("2 doublons ignorés");
    expect(summary).toHaveTextContent("1 virements internes");
    expect(screen.getByRole("link", { name: "Voir les transactions" })).toHaveAttribute("href", "/donnees/transactions");
    await userEvent.click(screen.getByRole("button", { name: "Importer un autre relevé" }));
    expect(onRestart).toHaveBeenCalledOnce();
  });
});
