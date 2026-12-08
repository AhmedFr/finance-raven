import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { GoalsBlock } from "./GoalsBlock";

describe("GoalsBlock", () => {
  it("reports typed goals", async () => {
    const onChange = vi.fn();
    render(<GoalsBlock goals="" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("Objectifs perso"), "A");
    expect(onChange).toHaveBeenCalledWith("A");
  });

  it("shows the saved goals", () => {
    render(<GoalsBlock goals="Acheter un local" onChange={vi.fn()} />);
    expect(screen.getByLabelText("Objectifs perso")).toHaveValue("Acheter un local");
  });
});
