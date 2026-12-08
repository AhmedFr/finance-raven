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
  it("asks for confirmation then removes the right segment", async () => {
    const onRemove = vi.fn();
    render(<ProjectionList rows={ROWS} receipts={[]} onRemoveSegment={onRemove} />);
    await userEvent.click(screen.getAllByRole("button", { name: "Supprimer la période" })[1]);
    expect(onRemove).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
    expect(onRemove).toHaveBeenCalledWith("a", "s2");
    expect(screen.getAllByRole("button", { name: "Supprimer la période" })).toHaveLength(3);
  });
  it("cancels the confirmation on Escape", async () => {
    const onRemove = vi.fn();
    render(<ProjectionList rows={ROWS} receipts={[]} onRemoveSegment={onRemove} />);
    await userEvent.click(screen.getAllByRole("button", { name: "Supprimer la période" })[0]);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Confirmer la suppression" })).not.toBeInTheDocument();
    expect(onRemove).not.toHaveBeenCalled();
  });
  it("cancels the confirmation when focus leaves the row", async () => {
    render(<ProjectionList rows={ROWS} receipts={[]} onRemoveSegment={vi.fn()} />);
    await userEvent.click(screen.getAllByRole("button", { name: "Supprimer la période" })[0]);
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.queryByRole("button", { name: "Confirmer la suppression" })).not.toBeInTheDocument();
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
