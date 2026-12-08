import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeExitYear } from "../calendar.fixtures";
import { ExitFrise } from "./ExitFrise";

describe("ExitFrise", () => {
  it("shows the rule and one row per year", () => {
    render(<ExitFrise years={[makeExitYear({ year: 2026 }), makeExitYear({ year: 2027, status: "first_year_over", over: true })]} />);
    expect(screen.getByRole("region", { name: "Calendrier de sortie" })).toBeInTheDocument();
    expect(screen.getByText("Deux années civiles de suite au-dessus du plafond : sortie du régime micro au 1er janvier suivant.")).toBeInTheDocument();
    expect(screen.getByTestId("exit-year-2026")).toHaveTextContent("Pas de risque");
    expect(screen.getByTestId("exit-year-2027")).toHaveTextContent("Première année au-dessus");
  });
});
