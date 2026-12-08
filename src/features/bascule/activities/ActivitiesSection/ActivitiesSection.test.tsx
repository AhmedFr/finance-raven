import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../../../store/appStore";
import { defaultBascule, initialState } from "../../../../store/defaults";
import { ActivitiesSection } from "./ActivitiesSection";

const sources = [
  { id: "s1", name: "Acme Inc.", currency: "USD" as const, zone: "HORS_UE" as const },
  { id: "s2", name: "Studio Nord", currency: "EUR" as const, zone: "FR" as const },
];

const activity = (over: object) => ({
  id: "a", label: "X", nature: "bnc" as const, status: "declaree" as const, sourceIds: [] as string[],
  invoiceMentions: [] as string[], insurance: null, notes: "", ...over,
});

const seed = (activities: ReturnType<typeof activity>[]) =>
  useAppStore.setState({
    ...initialState("2026-10-09"),
    onboarded: true,
    sources,
    bascule: { ...defaultBascule(), activities },
  });

beforeEach(() => seed([]));

describe("ActivitiesSection", () => {
  it("shows an empty state", () => {
    render(<ActivitiesSection />);
    expect(screen.getByText(/Aucune activité pour l'instant/)).toBeInTheDocument();
    expect(screen.queryByTestId("activity-row")).toBeNull();
  });

  it("lists activities with cap, linked sources and procedure hint", () => {
    seed([
      activity({ id: "a1", label: "Formation", sourceIds: ["s1", "s2"], status: "a_declarer" }),
      activity({ id: "a2", label: "Atelier", status: "declaree" }),
    ]);
    render(<ActivitiesSection />);
    const rows = screen.getAllByTestId("activity-row");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("Acme Inc., Studio Nord");
    expect(rows[0]).toHaveTextContent("Plafond");
    expect(rows[0]).toHaveTextContent("Démarche");
    expect(rows[1]).not.toHaveTextContent("Démarche");
    expect(screen.queryByText(/Activités mixtes/)).toBeNull();
  });

  it("shows the mixed-activity note when services and vente coexist", () => {
    seed([activity({ id: "a1", label: "Cours" }), activity({ id: "a2", label: "Boutique", nature: "bic_vente" })]);
    render(<ActivitiesSection />);
    expect(screen.getByText(/Activités mixtes/)).toBeInTheDocument();
  });

  it("adds an activity through the drawer", async () => {
    render(<ActivitiesSection />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une activité" }));
    const dialog = screen.getByRole("dialog", { name: "Activité" });
    await userEvent.type(within(dialog).getByLabelText("Nom de l'activité"), "Atelier Lumen");
    await userEvent.click(within(dialog).getByRole("checkbox", { name: "Studio Nord" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    const { activities } = useAppStore.getState().bascule;
    expect(activities).toHaveLength(1);
    expect(activities[0]).toMatchObject({ label: "Atelier Lumen", sourceIds: ["s2"], status: "idee" });
  });

  it("edits an activity", async () => {
    seed([activity({ id: "a1", label: "Formation" })]);
    render(<ActivitiesSection />);
    await userEvent.click(screen.getByRole("button", { name: "Modifier Formation" }));
    const input = screen.getByLabelText("Nom de l'activité");
    await userEvent.clear(input);
    await userEvent.type(input, "Formation pro");
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(useAppStore.getState().bascule.activities[0].label).toBe("Formation pro");
  });

  it("asks for confirmation before deleting", async () => {
    seed([activity({ id: "a1", label: "Formation" })]);
    render(<ActivitiesSection />);
    await userEvent.click(screen.getByRole("button", { name: "Supprimer Formation" }));
    expect(useAppStore.getState().bascule.activities).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression de Formation" }));
    expect(useAppStore.getState().bascule.activities).toHaveLength(0);
  });
});
