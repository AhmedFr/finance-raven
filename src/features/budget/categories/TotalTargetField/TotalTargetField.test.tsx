import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TotalTargetField } from "./TotalTargetField";

describe("TotalTargetField", () => {
  it("commits on Enter and on blur", async () => {
    const onCommit = vi.fn();
    render(<TotalTargetField value={null} onCommit={onCommit} />);
    const input = screen.getByLabelText("Objectif total du mois (€)");
    await userEvent.type(input, "1800,5{Enter}");
    expect(onCommit).toHaveBeenLastCalledWith(1800.5);
  });

  it("commits null when the field is emptied", async () => {
    const onCommit = vi.fn();
    render(<TotalTargetField value={500} onCommit={onCommit} />);
    await userEvent.clear(screen.getByLabelText("Objectif total du mois (€)"));
    await userEvent.tab();
    expect(onCommit).toHaveBeenLastCalledWith(null);
  });

  it("restores the stored value on invalid input", async () => {
    const onCommit = vi.fn();
    render(<TotalTargetField value={500} onCommit={onCommit} />);
    const input = screen.getByLabelText("Objectif total du mois (€)");
    await userEvent.clear(input);
    await userEvent.type(input, "abc");
    await userEvent.tab();
    expect(onCommit).not.toHaveBeenCalled();
    expect(input).toHaveValue("500");
  });
});
