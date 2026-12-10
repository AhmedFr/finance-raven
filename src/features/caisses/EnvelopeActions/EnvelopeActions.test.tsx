import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EnvelopeActions } from "./EnvelopeActions";

describe("EnvelopeActions", () => {
  it("edits directly", async () => {
    const onEdit = vi.fn();
    render(<EnvelopeActions onEdit={onEdit} onDelete={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Modifier" }));
    expect(onEdit).toHaveBeenCalledOnce();
  });

  it("deletes only after the second confirmation step", async () => {
    const onDelete = vi.fn();
    render(<EnvelopeActions onEdit={vi.fn()} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la caisse" }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByText("Ses mouvements seront supprimés aussi.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it("can cancel the confirmation", async () => {
    render(<EnvelopeActions onEdit={vi.fn()} onDelete={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la caisse" }));
    await userEvent.click(screen.getByRole("button", { name: "Annuler" }));
    expect(screen.getByRole("button", { name: "Supprimer la caisse" })).toBeInTheDocument();
  });
});
