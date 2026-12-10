import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MovementForm } from "./MovementForm";

describe("MovementForm", () => {
  it("adds a movement dated today by default and resets", async () => {
    const onAdd = vi.fn();
    render(<MovementForm today="2026-12-10" onAdd={onAdd} />);
    await userEvent.type(screen.getByLabelText("Montant"), "-40");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(onAdd).toHaveBeenCalledWith({ amount: -40, date: "2026-12-10", origin: "manual" });
    expect(screen.getByLabelText("Montant")).toHaveValue("");
  });

  it("adds a starting amount", async () => {
    const onAdd = vi.fn();
    render(<MovementForm today="2026-12-10" onAdd={onAdd} />);
    await userEvent.type(screen.getByLabelText("Montant"), "1000");
    await userEvent.selectOptions(screen.getByLabelText("Type"), "Montant de départ");
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(onAdd).toHaveBeenCalledWith({ amount: 1000, date: "2026-12-10", origin: "opening" });
  });

  it("blocks an empty amount", async () => {
    const onAdd = vi.fn();
    render(<MovementForm today="2026-12-10" onAdd={onAdd} />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });
});
