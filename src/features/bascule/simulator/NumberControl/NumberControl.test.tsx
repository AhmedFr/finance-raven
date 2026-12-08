import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NumberControl } from "./NumberControl";

describe("NumberControl", () => {
  it("commits each valid value as it is typed", async () => {
    const onCommit = vi.fn();
    render(<NumberControl label="Parts fiscales" value={1} step={0.5} onCommit={onCommit} />);
    const input = screen.getByLabelText("Parts fiscales");
    expect(input).toHaveAttribute("step", "0.5");
    await userEvent.clear(input);
    await userEvent.type(input, "2.5");
    expect(onCommit).toHaveBeenLastCalledWith(2.5);
  });
  it("does not commit a value under the minimum and restores on blur", async () => {
    const onCommit = vi.fn();
    render(<NumberControl label="Charges" value={100} onCommit={onCommit} />);
    const input = screen.getByLabelText("Charges");
    await userEvent.clear(input);
    await userEvent.type(input, "-5");
    expect(onCommit).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(input).toHaveValue(100);
  });
  it("follows external value changes and shows the hint", () => {
    const { rerender } = render(<NumberControl label="CA" value={10} onCommit={vi.fn()} hint="Calendrier : 10 €" />);
    rerender(<NumberControl label="CA" value={20} onCommit={vi.fn()} hint="Calendrier : 10 €" />);
    expect(screen.getByLabelText("CA")).toHaveValue(20);
    expect(screen.getByText("Calendrier : 10 €")).toBeInTheDocument();
  });
});
