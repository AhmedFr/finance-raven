import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RuleForm } from "./RuleForm";

const categories = [
  { id: "courses", label: "Courses", scope: "perso" as const, monthlyTarget: null, archived: false },
  { id: "maison", label: "Maison", scope: "perso" as const, monthlyTarget: null, archived: false },
];
const accounts = [{ id: "a1", bank: "Wise", label: "Wise EUR", currency: "EUR" as const, scope: "perso" as const, kind: "courant" as const, openingBalance: null }];

describe("RuleForm", () => {
  it("submits a rule with account and sign", async () => {
    const onSubmit = vi.fn();
    render(<RuleForm initial={null} categories={categories} accounts={accounts} onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText("Le libellé contient"), "edf");
    await userEvent.selectOptions(screen.getByLabelText("Catégorie"), "Maison");
    await userEvent.selectOptions(screen.getByLabelText("Compte"), "Wise EUR");
    await userEvent.selectOptions(screen.getByLabelText("Sens"), "Dépenses");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith({ match: "edf", categoryId: "maison", accountId: "a1", sign: "debit" });
  });

  it("defaults to all accounts and both signs, and refuses an empty match", async () => {
    const onSubmit = vi.fn();
    render(<RuleForm initial={null} categories={categories} accounts={accounts} onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toHaveTextContent("texte à chercher");
    await userEvent.type(screen.getByLabelText("Le libellé contient"), "EDF");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith({ match: "EDF", categoryId: "courses", accountId: null, sign: null });
  });
});
