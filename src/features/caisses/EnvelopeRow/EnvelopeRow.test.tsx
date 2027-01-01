import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import type { EnvelopeView } from "../../../domain/caisses";
import { EnvelopeRow } from "./EnvelopeRow";

const view = (over: Partial<EnvelopeView> = {}): EnvelopeView => ({
  envelope: { id: "p", label: "Précaution", goal: 1000, targetDate: null, accountId: null, priority: 1, kind: "epargne" },
  balance: 500,
  progress: 0.5,
  projection: { reached: false, monthlyPace: 100, date: "2027-03-15", basis: "receipts", until: null },
  ...over,
});
const renderRow = (v: EnvelopeView, props: { first?: boolean; last?: boolean; onMove?: () => void } = {}) =>
  render(<MemoryRouter><EnvelopeRow view={v} first={props.first ?? false} last={props.last ?? false} onMove={props.onMove ?? vi.fn()} /></MemoryRouter>);

describe("EnvelopeRow", () => {
  it("links to the envelope with amount, goal, progress and projected month", () => {
    renderRow(view());
    expect(screen.getByRole("link")).toHaveAttribute("href", "/caisses/p");
    expect(screen.getByTestId("envelope-amount").textContent).toMatch(/500,00\s€/);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText("Atteint vers mars 2027, selon tes encaissements à venir")).toBeInTheDocument();
  });

  it("shows the reached and no pace states", () => {
    const { unmount } = renderRow(view({ projection: { reached: true, monthlyPace: 0, date: null, basis: null, until: null } }));
    expect(screen.getByText("Objectif atteint")).toBeInTheDocument();
    unmount();
    renderRow(view({ projection: { reached: false, monthlyPace: 0, date: null, basis: null, until: null } }));
    expect(screen.getByText("Pas de rythme pour estimer")).toBeInTheDocument();
  });

  it("states what the estimated date is based on", () => {
    const { unmount } = renderRow(view({ projection: { reached: false, monthlyPace: 100, date: "2028-06-10", basis: "pace", until: null } }));
    expect(screen.getByText("Atteint vers juin 2028, selon ton rythme des 3 derniers mois")).toBeInTheDocument();
    unmount();
    renderRow(view({ projection: { reached: false, monthlyPace: 100, date: null, basis: "receipts", until: "2036-12-31" } }));
    expect(screen.getByText("Pas atteint d'ici déc. 2036 avec tes encaissements à venir")).toBeInTheDocument();
  });

  it("hides goal parts without goal", () => {
    renderRow(view({ envelope: { id: "v", label: "Vie courante", goal: null, targetDate: null, accountId: null, priority: 0, kind: "vie_courante" }, progress: null }));
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("moves up and down, disabled at the ends", async () => {
    const onMove = vi.fn();
    renderRow(view(), { onMove });
    await userEvent.click(screen.getByRole("button", { name: "Monter Précaution" }));
    await userEvent.click(screen.getByRole("button", { name: "Descendre Précaution" }));
    expect(onMove).toHaveBeenNthCalledWith(1, "p", -1);
    expect(onMove).toHaveBeenNthCalledWith(2, "p", 1);
  });

  it("disables the unavailable direction", () => {
    renderRow(view(), { first: true, last: true });
    expect(screen.getByRole("button", { name: "Monter Précaution" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Descendre Précaution" })).toBeDisabled();
  });
});
