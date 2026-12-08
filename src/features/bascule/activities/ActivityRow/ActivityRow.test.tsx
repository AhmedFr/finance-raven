import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ActivityRow } from "./ActivityRow";
import type { ActivityRowProps } from "./ActivityRow.types";

const base: ActivityRowProps = {
  activity: {
    id: "a1", label: "Formation", nature: "bnc", status: "a_declarer", sourceIds: ["s1"],
    invoiceMentions: ["Mention test"], insurance: "RC pro", notes: "Notes test",
  },
  sourceNames: ["Acme Inc.", "Studio Nord"],
  capText: "Plafond 2026 : 83 600 € (services)",
  hint: "Déclare l'activité sur le guichet unique.",
  confirmingDelete: false,
  onCancelDelete: vi.fn(),
  onEdit: vi.fn(),
  onDelete: vi.fn(),
};

const renderRow = (props: Partial<ActivityRowProps> = {}) => render(<ul><ActivityRow {...base} {...props} /></ul>);

describe("ActivityRow", () => {
  it("shows every field of the activity", () => {
    renderRow();
    const row = screen.getByTestId("activity-row");
    for (const text of ["Formation", "À déclarer", "Acme Inc., Studio Nord", "83 600", "Mention test", "RC pro", "Notes test", "guichet unique"]) {
      expect(row).toHaveTextContent(text);
    }
  });
  it("hides the hint, insurance and notes when absent", () => {
    renderRow({ hint: null, activity: { ...base.activity, insurance: null, notes: "", invoiceMentions: [] }, sourceNames: [] });
    const row = screen.getByTestId("activity-row");
    expect(row).toHaveTextContent("Aucune source liée");
    expect(row).not.toHaveTextContent("Démarche");
    expect(row).not.toHaveTextContent("Assurance");
  });
  it("calls the edit and delete handlers from labelled buttons", async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    renderRow({ onEdit, onDelete });
    await userEvent.click(screen.getByRole("button", { name: "Modifier Formation" }));
    await userEvent.click(screen.getByRole("button", { name: "Supprimer Formation" }));
    expect(onEdit).toHaveBeenCalled();
    expect(onDelete).toHaveBeenCalled();
  });
  it("cancels the confirmation on Escape and when focus leaves", async () => {
    const onCancelDelete = vi.fn();
    renderRow({ confirmingDelete: true, onCancelDelete });
    screen.getByRole("button", { name: "Confirmer la suppression de Formation" }).focus();
    await userEvent.keyboard("{Escape}");
    expect(onCancelDelete).toHaveBeenCalledTimes(1);
    await userEvent.click(document.body);
    expect(onCancelDelete).toHaveBeenCalledTimes(2);
  });
  it("asks for confirmation when confirming", () => {
    renderRow({ confirmingDelete: true });
    expect(screen.getByRole("button", { name: "Confirmer la suppression de Formation" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Supprimer Formation" })).toBeNull();
  });
});
