import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CategoryForm } from "./CategoryForm";

describe("CategoryForm", () => {
  it("submits a new category", async () => {
    const onSubmit = vi.fn();
    render(<CategoryForm initial={null} onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText("Nom"), " Sport ");
    await userEvent.selectOptions(screen.getByLabelText("Usage"), "Pro");
    await userEvent.type(screen.getByLabelText("Objectif mensuel (€)"), "45,5");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith({ label: "Sport", scope: "pro", monthlyTarget: 45.5 });
  });

  it("refuses an empty name and a negative target", async () => {
    const onSubmit = vi.fn();
    render(<CategoryForm initial={null} onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Donne un nom");
    await userEvent.type(screen.getByLabelText("Nom"), "Sport");
    await userEvent.type(screen.getByLabelText("Objectif mensuel (€)"), "-3");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toHaveTextContent("objectif valide");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("prefills an existing category and clears the target", async () => {
    const onSubmit = vi.fn();
    render(<CategoryForm initial={{ id: "c", label: "Courses", scope: "perso", monthlyTarget: 300, archived: false }} onSubmit={onSubmit} onCancel={() => {}} />);
    expect(screen.getByLabelText("Objectif mensuel (€)")).toHaveValue("300");
    await userEvent.clear(screen.getByLabelText("Objectif mensuel (€)"));
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSubmit).toHaveBeenCalledWith({ label: "Courses", scope: "perso", monthlyTarget: null });
  });
});
