import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExpenseLinkSection } from "./ExpenseLinkSection";
import type { ExpenseLinkSectionProps } from "./ExpenseLinkSection.types";

const base: ExpenseLinkSectionProps = {
  linkedLabel: null, suggestions: [{ id: "s1", targetLabel: "Spotify" }], onUnlink: vi.fn(), onLink: vi.fn(), onCreatePurchase: vi.fn(),
};

describe("ExpenseLinkSection", () => {
  it("shows the linked expense and unlinks it", async () => {
    const onUnlink = vi.fn();
    render(<ExpenseLinkSection {...base} linkedLabel="Spotify" onUnlink={onUnlink} />);
    expect(screen.getByText("Rapprochée de Spotify")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Dissocier" }));
    expect(onUnlink).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Créer un achat" })).toBeNull();
  });
  it("says when the linked expense was deleted and still unlinks", async () => {
    const onUnlink = vi.fn();
    render(<ExpenseLinkSection {...base} linkedMissing onUnlink={onUnlink} />);
    expect(screen.getByText("Rapprochée d'une dépense supprimée")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Dissocier" }));
    expect(onUnlink).toHaveBeenCalledOnce();
  });
  it("links a suggestion", async () => {
    const onLink = vi.fn();
    render(<ExpenseLinkSection {...base} onLink={onLink} />);
    await userEvent.click(screen.getByRole("button", { name: "Associer à Spotify" }));
    expect(onLink).toHaveBeenCalledWith("s1");
  });
  it("creates a purchase", async () => {
    const onCreatePurchase = vi.fn();
    render(<ExpenseLinkSection {...base} suggestions={[]} onCreatePurchase={onCreatePurchase} />);
    expect(screen.getByText("Aucune dépense ne correspond.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Créer un achat" }));
    expect(onCreatePurchase).toHaveBeenCalledOnce();
  });
  it("disables actions while busy", () => {
    render(<ExpenseLinkSection {...base} busy />);
    expect(screen.getByRole("button", { name: "Créer un achat" })).toBeDisabled();
  });
});
