import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ScopeFilter } from "./ScopeFilter";

describe("ScopeFilter", () => {
  it("exposes three radios and marks the selected one", () => {
    render(<ScopeFilter value="pro" onChange={vi.fn()} />);
    expect(screen.getByRole("radiogroup", { name: "Filtrer par usage" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual(["Tout", "Pro", "Perso"]);
    expect(screen.getByRole("radio", { name: "Pro" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Tout" })).toHaveAttribute("aria-checked", "false");
  });
  it("reports the chosen filter", async () => {
    const onChange = vi.fn();
    render(<ScopeFilter value="tout" onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "Perso" }));
    expect(onChange).toHaveBeenCalledWith("perso");
  });
  it("uses a roving tabindex", () => {
    render(<ScopeFilter value="pro" onChange={vi.fn()} />);
    expect(screen.getByRole("radio", { name: "Pro" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radio", { name: "Tout" })).toHaveAttribute("tabindex", "-1");
    expect(screen.getByRole("radio", { name: "Perso" })).toHaveAttribute("tabindex", "-1");
  });
  it("moves and selects with arrow keys, wrapping around", async () => {
    const onChange = vi.fn();
    render(<ScopeFilter value="tout" onChange={onChange} />);
    screen.getByRole("radio", { name: "Tout" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith("pro");
    expect(screen.getByRole("radio", { name: "Pro" })).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(onChange).toHaveBeenLastCalledWith("perso");
  });
});
