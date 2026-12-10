import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defaultBudget } from "../../../../domain/budget";
import { useAppStore } from "../../../../store/appStore";
import { seedStatements } from "../../../donnees/testing/seedStatements";
import { RuleSheet } from "./RuleSheet";

beforeEach(() => {
  seedStatements();
  useAppStore.setState({ budget: defaultBudget(), addRule: vi.fn(), updateRule: vi.fn() });
});

describe("RuleSheet", () => {
  it("adds a rule from the drawer", async () => {
    const onClose = vi.fn();
    render(<RuleSheet state={{ mode: "new" }} onClose={onClose} />);
    const dialog = screen.getByRole("dialog", { name: "Règle" });
    await userEvent.type(within(dialog).getByLabelText("Le libellé contient"), "EDF");
    await userEvent.selectOptions(within(dialog).getByLabelText("Catégorie"), "Maison");
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(useAppStore.getState().addRule).toHaveBeenCalledWith({ match: "EDF", categoryId: "maison", accountId: null, sign: null });
    expect(onClose).toHaveBeenCalled();
  });

  it("edits an existing rule", async () => {
    const rule = { id: "r1", match: "EDF", categoryId: "maison", accountId: null, sign: null, priority: 1, createdAt: "2026-01-01T00:00:00.000Z" };
    useAppStore.setState({ budget: { ...defaultBudget(), rules: [rule] } });
    render(<RuleSheet state={{ mode: "edit", id: "r1" }} onClose={() => {}} />);
    await userEvent.clear(screen.getByLabelText("Le libellé contient"));
    await userEvent.type(screen.getByLabelText("Le libellé contient"), "ENGIE");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(useAppStore.getState().updateRule).toHaveBeenCalledWith("r1", { match: "ENGIE", categoryId: "maison", accountId: null, sign: null });
  });
});
