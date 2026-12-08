import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ShareControl } from "./ShareControl";

describe("ShareControl", () => {
  it("shows the share as a percentage over a 0 to 100 range", () => {
    render(<ShareControl label="Part en rémunération" value={0.5} onChange={vi.fn()} />);
    const range = screen.getByLabelText("Part en rémunération");
    expect(range).toHaveAttribute("min", "0");
    expect(range).toHaveAttribute("max", "100");
    expect(range).toHaveValue("50");
    expect(screen.getByRole("status")).toHaveTextContent("50");
  });
  it("reports the new ratio", () => {
    const onChange = vi.fn();
    render(<ShareControl label="Part en rémunération" value={0.5} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Part en rémunération"), { target: { value: "80" } });
    expect(onChange).toHaveBeenCalledWith(0.8);
  });
});
