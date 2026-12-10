import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MonthSwitch } from "./MonthSwitch";

describe("MonthSwitch", () => {
  it("shows the label and fires both directions", async () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    render(<MonthSwitch label="décembre 2026" onPrevious={onPrevious} onNext={onNext} />);
    expect(screen.getByTestId("budget-month-label")).toHaveTextContent("décembre 2026");
    await userEvent.click(screen.getByRole("button", { name: "Mois précédent" }));
    await userEvent.click(screen.getByRole("button", { name: "Mois suivant" }));
    expect(onPrevious).toHaveBeenCalledOnce();
    expect(onNext).toHaveBeenCalledOnce();
  });
});
