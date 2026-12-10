import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defaultBudget } from "../../../../domain/budget";
import { useAppStore } from "../../../../store/appStore";
import { seedStatements } from "../../../donnees/testing/seedStatements";
import { RulesSection } from "./RulesSection";

vi.mock("../../../../data/budget", () => ({
  useRulesPreview: () => ({ patches: [], byCategory: {} }),
  applyRulesToPast: vi.fn(),
}));

const rule = (id: string, match: string, priority: number) => ({ id, match, categoryId: "maison", accountId: null, sign: null, priority, createdAt: "2026-01-01T00:00:00.000Z" });

beforeEach(() => {
  seedStatements();
  useAppStore.setState({
    budget: { ...defaultBudget(), rules: [rule("r1", "EDF", 1), rule("r2", "ENGIE", 2)] },
    moveRule: vi.fn(), removeRule: vi.fn(),
  });
});

describe("RulesSection", () => {
  it("lists rules in evaluation order and wires the buttons", async () => {
    render(<RulesSection onNotice={() => {}} />);
    const rows = screen.getAllByTestId("rule-row");
    expect(rows[0]).toHaveTextContent("« ENGIE » vers Maison");
    expect(rows[1]).toHaveTextContent("« EDF » vers Maison");
    await userEvent.click(within(rows[1]).getByRole("button", { name: "Monter" }));
    expect(useAppStore.getState().moveRule).toHaveBeenCalledWith("r1", "up");
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la règle ENGIE" }));
    expect(useAppStore.getState().removeRule).toHaveBeenCalledWith("r2");
  });

  it("opens the add drawer", async () => {
    render(<RulesSection onNotice={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une règle" }));
    expect(screen.getByRole("dialog", { name: "Règle" })).toBeInTheDocument();
    expect(screen.getByTestId("apply-preview")).toBeInTheDocument();
  });
});
