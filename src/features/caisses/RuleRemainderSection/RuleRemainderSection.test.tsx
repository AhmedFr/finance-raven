import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { envelope } from "../testing/caissesFixtures";
import { RuleRemainderSection } from "./RuleRemainderSection";

const envelopes = [envelope({ id: "p", label: "Précaution" }), envelope({ id: "j", label: "Projets", priority: 1 })];
const shares = [{ envelopeId: "p", percent: "60", capAtGoal: true }, { envelopeId: "j", percent: "40", capAtGoal: false }];

describe("RuleRemainderSection", () => {
  it("exposes one named control group per share and the total", () => {
    render(<RuleRemainderSection envelopes={envelopes} shares={shares} total={100} onChange={vi.fn()} onAdd={vi.fn()} onRemove={vi.fn()} />);
    expect(screen.getByLabelText("Pourcentage pour Précaution")).toHaveValue("60");
    expect(screen.getByRole("checkbox", { name: "S'arrête à l'objectif pour Précaution" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "S'arrête à l'objectif pour Projets" })).not.toBeChecked();
    expect(screen.getByTestId("remainder-total")).toHaveTextContent("Total : 100 %");
  });

  it("reports edits, additions and removals", async () => {
    const onChange = vi.fn();
    const onAdd = vi.fn();
    const onRemove = vi.fn();
    render(<RuleRemainderSection envelopes={envelopes} shares={shares} total={100} onChange={onChange} onAdd={onAdd} onRemove={onRemove} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "S'arrête à l'objectif pour Projets" }));
    expect(onChange).toHaveBeenCalledWith(1, { capAtGoal: true });
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une caisse au reste" }));
    expect(onAdd).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: "Retirer Projets" }));
    expect(onRemove).toHaveBeenCalledWith(1);
  });
});
