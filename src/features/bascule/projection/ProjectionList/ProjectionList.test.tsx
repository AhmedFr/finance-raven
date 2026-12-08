import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProjectionList } from "./ProjectionList";
import { RECEIPTS, ROWS } from "./ProjectionList.fixtures";

describe("ProjectionList", () => {
  it("lists segments with lag, open end and amounts", () => {
    render(<ProjectionList rows={ROWS} receipts={[]} onRemoveSegment={vi.fn()} />);
    expect(screen.getByText("Acme Inc.")).toBeInTheDocument();
    expect(screen.getByText("Paiement : mois suivant")).toBeInTheDocument();
    expect(screen.getByText(/Du 1 janv. 2027 au 10 févr. 2027/)).toBeInTheDocument();
    expect(screen.getAllByText(/sans fin/)).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Supprimer la période" })).toHaveLength(3);
  });
  it("removes the right segment", async () => {
    const onRemove = vi.fn();
    render(<ProjectionList rows={ROWS} receipts={[]} onRemoveSegment={onRemove} />);
    await userEvent.click(screen.getAllByRole("button", { name: "Supprimer la période" })[1]);
    expect(onRemove).toHaveBeenCalledWith("a", "s2");
  });
  it("shows projected receipts tagged Projeté", () => {
    render(<ProjectionList rows={ROWS} receipts={RECEIPTS} onRemoveSegment={vi.fn()} />);
    const items = screen.getAllByText("Projeté");
    expect(items).toHaveLength(2);
    expect(within(items[0].closest("li") as HTMLElement).getByText(/févr. 2027 · Acme Inc./)).toBeInTheDocument();
  });
  it("explains the empty state", () => {
    render(<ProjectionList rows={[]} receipts={[]} onRemoveSegment={vi.fn()} />);
    expect(screen.getByText(/Aucune projection/)).toBeInTheDocument();
  });
});
