import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeFxCases } from "../calendar.fixtures";
import { FxCasesCard } from "./FxCasesCard";

const cases = makeFxCases([null, "2029-01-01", "2029-01-01"]);

describe("FxCasesCard", () => {
  it("gives each case its revenue and exit date", () => {
    render(<FxCasesCard cases={cases} currencies={["USD"]} today="2027-03-01" />);
    expect(screen.getByTestId("fx-case-low")).toHaveTextContent(/de moins.*en 2027\s*57\s000.*en 2028.*Pas de sortie prévue/);
    expect(screen.getByTestId("fx-case-mid")).toHaveTextContent(/Au taux actuel.*60\s000.*1er janvier 2029/);
    expect(screen.getByTestId("fx-case-high")).toHaveTextContent(/de plus.*63\s000/);
  });
  it("is hidden without a foreign currency ahead", () => {
    const { container } = render(<FxCasesCard cases={cases} currencies={[]} today="2027-03-01" />);
    expect(container).toBeEmptyDOMElement();
  });
});
