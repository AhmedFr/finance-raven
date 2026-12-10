import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CreateEntryForm } from "./CreateEntryForm";
import { DRAFT_FIXTURE, SOURCES_FIXTURE } from "./CreateEntryForm.fixtures";

describe("CreateEntryForm", () => {
  it("preselects the guessed source and submits the edited label", async () => {
    const onSubmit = vi.fn();
    render(<CreateEntryForm draft={DRAFT_FIXTURE} sources={SOURCES_FIXTURE} onSubmit={onSubmit} />);
    expect(screen.getByLabelText("Source")).toHaveValue("s1");
    await userEvent.clear(screen.getByLabelText("Libellé"));
    await userEvent.type(screen.getByLabelText("Libellé"), "Facture 12");
    await userEvent.click(screen.getByRole("button", { name: "Créer l'encaissement" }));
    expect(onSubmit).toHaveBeenCalledWith("s1", "Facture 12");
  });
  it("asks for a source when none was guessed", async () => {
    const onSubmit = vi.fn();
    render(<CreateEntryForm draft={{ ...DRAFT_FIXTURE, sourceId: null }} sources={SOURCES_FIXTURE} onSubmit={onSubmit} />);
    await userEvent.selectOptions(screen.getByLabelText("Source"), "");
    await userEvent.click(screen.getByRole("button", { name: "Créer l'encaissement" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choisis une source.");
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("does not preselect a source when none was guessed", async () => {
    const onSubmit = vi.fn();
    render(<CreateEntryForm draft={{ ...DRAFT_FIXTURE, sourceId: null }} sources={SOURCES_FIXTURE} onSubmit={onSubmit} />);
    expect(screen.getByLabelText("Source")).toHaveValue("");
    await userEvent.click(screen.getByRole("button", { name: "Créer l'encaissement" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Choisis une source.");
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("points to the settings when there is no source", () => {
    render(<CreateEntryForm draft={DRAFT_FIXTURE} sources={[]} onSubmit={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Créer l'encaissement" })).not.toBeInTheDocument();
  });
});
