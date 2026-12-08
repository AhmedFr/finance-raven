import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SituationBlock } from "./SituationBlock";

describe("SituationBlock", () => {
  it("lists each line with its label and value", () => {
    render(<SituationBlock lines={[{ label: "Déclaration URSSAF", value: "Mensuelle" }, { label: "Activité déclarée", value: "Formation : Déclarée" }]} />);
    expect(screen.getByRole("heading", { name: "1. Situation" })).toBeInTheDocument();
    expect(screen.getByText("Déclaration URSSAF")).toBeInTheDocument();
    expect(screen.getByText("Formation : Déclarée")).toBeInTheDocument();
  });
});
