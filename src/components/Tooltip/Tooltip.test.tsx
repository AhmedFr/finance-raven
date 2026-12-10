import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tooltip } from "./Tooltip";

afterEach(() => vi.useRealTimers());

describe("Tooltip", () => {
  it("shows on focus at once and hides on Escape and blur", async () => {
    const user = userEvent.setup();
    render(<Tooltip label="Accueil"><button type="button">a</button></Tooltip>);
    const button = screen.getByRole("button");
    await user.tab();
    expect(screen.getByRole("tooltip")).toHaveTextContent("Accueil");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    act(() => button.blur());
    act(() => button.focus());
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    act(() => button.blur());
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("keeps focus on its child when it gets enabled or disabled", () => {
    const { rerender } = render(<Tooltip label="Accueil" disabled><button type="button">a</button></Tooltip>);
    const button = screen.getByRole("button");
    act(() => button.focus());
    rerender(<Tooltip label="Accueil"><button type="button">a</button></Tooltip>);
    expect(document.activeElement).toBe(button);
    rerender(<Tooltip label="Accueil" disabled><button type="button">a</button></Tooltip>);
    expect(document.activeElement).toBe(button);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("waits 300 ms on hover", () => {
    vi.useFakeTimers();
    render(<Tooltip label="Accueil"><button type="button">a</button></Tooltip>);
    fireEvent.mouseEnter(screen.getByRole("button").parentElement as HTMLElement);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(300); });
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    fireEvent.mouseLeave(screen.getByRole("button").parentElement as HTMLElement);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("renders nothing extra when disabled", async () => {
    const user = userEvent.setup();
    render(<Tooltip label="Accueil" disabled><button type="button">a</button></Tooltip>);
    await user.tab();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});
