import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Envelope } from "../../../domain/caisses";
import type { Account } from "../../../domain/statements/statements.types";
import { EnvelopeForm } from "./EnvelopeForm";

const accounts: Account[] = [{ id: "a1", bank: "Wise", label: "Wise EUR", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null }];
const envelope: Envelope = { id: "p", label: "Précaution", goal: 500, targetDate: null, accountId: "a1", priority: 1, kind: "epargne" };

describe("EnvelopeForm", () => {
  it("submits a new envelope", async () => {
    const onSubmit = vi.fn();
    render(<EnvelopeForm initial={null} accounts={accounts} reserveTaken={false} onSubmit={onSubmit} onCancel={vi.fn()} />);
    await userEvent.type(screen.getByLabelText("Nom"), "Vacances");
    await userEvent.type(screen.getByLabelText("Objectif"), "1200");
    await userEvent.selectOptions(screen.getByLabelText("Compte"), "Wise EUR");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith({ label: "Vacances", kind: "epargne", goal: 1200, targetDate: null, accountId: "a1" });
  });

  it("shows a validation error and does not submit", async () => {
    const onSubmit = vi.fn();
    render(<EnvelopeForm initial={null} accounts={accounts} reserveTaken={false} onSubmit={onSubmit} onCancel={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Donne un nom à la caisse.");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("prefills when editing and disables a second reserve", () => {
    render(<EnvelopeForm initial={envelope} accounts={accounts} reserveTaken onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByLabelText("Nom")).toHaveValue("Précaution");
    expect(screen.getByLabelText("Objectif")).toHaveValue("500");
    expect(screen.getByRole("option", { name: "Réserve fiscale" })).toBeDisabled();
    expect(screen.getByRole("option", { name: "Aucun compte" })).toBeInTheDocument();
  });
});
