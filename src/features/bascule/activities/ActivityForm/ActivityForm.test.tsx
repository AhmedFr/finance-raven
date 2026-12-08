import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { INVOICE_MENTION_SUGGESTIONS } from "../../../../domain/activities/activities.constants";
import { ActivityForm } from "./ActivityForm";

const sources = [
  { id: "s1", name: "Acme Inc.", currency: "USD" as const, zone: "HORS_UE" as const },
  { id: "s2", name: "Studio Nord", currency: "EUR" as const, zone: "FR" as const },
];

describe("ActivityForm", () => {
  it("shows an error and does not submit without a name", async () => {
    const onSubmit = vi.fn();
    render(<ActivityForm initial={null} sources={sources} defaultNature="bnc" onSubmit={onSubmit} onCancel={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Donne un nom");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits fields, linked sources and mentions added by chip", async () => {
    const onSubmit = vi.fn();
    render(<ActivityForm initial={null} sources={sources} defaultNature="bnc" onSubmit={onSubmit} onCancel={vi.fn()} />);
    await userEvent.type(screen.getByLabelText("Nom de l'activité"), "Formation");
    await userEvent.selectOptions(screen.getByLabelText("Statut"), "declaree");
    await userEvent.click(screen.getByRole("checkbox", { name: "Acme Inc." }));
    const first = INVOICE_MENTION_SUGGESTIONS[0];
    await userEvent.click(screen.getByRole("button", { name: first.text }));
    await userEvent.type(screen.getByLabelText("Assurance"), "RC pro");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith({
      label: "Formation", nature: "bnc", status: "declaree", sourceIds: ["s1"],
      invoiceMentions: [first.text], insurance: "RC pro", notes: "",
    });
  });

  it("prefills from an existing activity and cancels", async () => {
    const onCancel = vi.fn();
    render(
      <ActivityForm
        initial={{ id: "a", label: "Location", nature: "bic_location", status: "idee", sourceIds: ["s2"], invoiceMentions: ["M1", "M2"], insurance: null, notes: "N" }}
        sources={sources} defaultNature="bnc" onSubmit={vi.fn()} onCancel={onCancel}
      />,
    );
    expect(screen.getByLabelText("Nom de l'activité")).toHaveValue("Location");
    expect(screen.getByRole("checkbox", { name: "Studio Nord" })).toBeChecked();
    expect(screen.getByLabelText("Mentions sur la facture")).toHaveValue("M1\nM2");
    await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
    expect(onCancel).toHaveBeenCalled();
  });
});
