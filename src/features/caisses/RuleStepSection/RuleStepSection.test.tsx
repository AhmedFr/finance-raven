import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { envelope } from "../testing/caissesFixtures";
import { RuleStepSection } from "./RuleStepSection";

describe("RuleStepSection", () => {
  it("reports envelope and value changes", async () => {
    const onEnvelope = vi.fn();
    const onValue = vi.fn();
    render(
      <RuleStepSection
        title="1. Réserve fiscale"
        envelopes={[envelope({ id: "r", label: "Réserve fiscale" }), envelope({ id: "v", label: "Vie courante" })]}
        envelopeId="r"
        onEnvelope={onEnvelope}
        valueLabel="Pourcentage du brut"
        value="25"
        onValue={onValue}
      />,
    );
    expect(screen.getByRole("region", { name: "1. Réserve fiscale" })).toBeInTheDocument();
    expect(screen.getByLabelText("Pourcentage du brut")).toHaveValue("25");
    await userEvent.selectOptions(screen.getByLabelText("Caisse"), "Vie courante");
    expect(onEnvelope).toHaveBeenCalledWith("v");
    await userEvent.type(screen.getByLabelText("Pourcentage du brut"), "5");
    expect(onValue).toHaveBeenCalledWith("255");
  });
});
