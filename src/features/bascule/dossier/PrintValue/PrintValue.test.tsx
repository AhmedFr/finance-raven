import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PrintValue } from "./PrintValue";

describe("PrintValue", () => {
  it("renders the text for the printed page", () => {
    render(<PrintValue text="Une holding ?" />);
    expect(screen.getByText("Une holding ?")).toHaveAttribute("data-print-only");
  });
});
