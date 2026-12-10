import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RuleRow } from "./RuleRow";

const rule = { id: "r", match: "EDF", categoryId: "maison", accountId: "a", sign: "debit" as const, priority: 1, createdAt: "2026-01-01T00:00:00.000Z" };
const base = { rule, categoryLabel: "Maison", accountLabel: "Wise EUR", isFirst: false, isLast: false, onMove: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() };

describe("RuleRow", () => {
  it("describes the rule with account and sign", () => {
    render(<ul><RuleRow {...base} /></ul>);
    const row = screen.getByTestId("rule-row");
    expect(row).toHaveTextContent("« EDF » vers Maison");
    expect(row).toHaveTextContent("Wise EUR · Dépenses");
  });

  it("moves, edits and deletes with named buttons", async () => {
    const onMove = vi.fn(); const onEdit = vi.fn(); const onDelete = vi.fn();
    render(<ul><RuleRow {...base} onMove={onMove} onEdit={onEdit} onDelete={onDelete} /></ul>);
    await userEvent.click(screen.getByRole("button", { name: "Monter" }));
    await userEvent.click(screen.getByRole("button", { name: "Descendre" }));
    await userEvent.click(screen.getByRole("button", { name: "Modifier la règle EDF" }));
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la règle EDF" }));
    expect(onMove.mock.calls).toEqual([["up"], ["down"]]);
    expect(onEdit).toHaveBeenCalled();
    expect(onDelete).toHaveBeenCalled();
  });

  it("disables the order buttons at the ends", () => {
    render(<ul><RuleRow {...base} isFirst isLast accountLabel={null} rule={{ ...rule, sign: null }} /></ul>);
    expect(screen.getByRole("button", { name: "Monter" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Descendre" })).toBeDisabled();
  });
});
