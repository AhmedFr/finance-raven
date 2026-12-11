import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { todayIso, yearOf } from "../../../domain/dates/dates";
import { createLedger } from "../../../domain/ledger/ledger";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { CashFlowSankeyCard } from "./CashFlowSankeyCard";

beforeEach(() => {
  useAppStore.setState(initialState(todayIso()));
  useAppStore.getState().loadDemo(todayIso());
});

describe("CashFlowSankeyCard", () => {
  it("renders the Sankey SVG diagram and mid-level summary breakdown without NaN", () => {
    const state = useAppStore.getState();
    const year = yearOf(todayIso());
    const ledger = createLedger(state.profile, state.entries);
    const { container } = render(<CashFlowSankeyCard year={year} ledger={ledger} />);
    expect(screen.getByTestId("cashflow-sankey")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: new RegExp(`Diagramme de flux de trésorerie ${year}`) })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Synthèse des flux" })).toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });
});
