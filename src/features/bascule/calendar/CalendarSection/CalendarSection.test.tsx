import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { todayIso, yearOf } from "../../../../domain/dates/dates";
import { useAppStore } from "../../../../store/appStore";
import { initialState } from "../../../../store/defaults";
import { CalendarSection } from "./CalendarSection";

beforeEach(() => {
  useAppStore.setState(initialState(todayIso()));
  useAppStore.getState().loadDemo(todayIso());
});

describe("CalendarSection", () => {
  it("shows the summary, the five years and the three cards", () => {
    render(<CalendarSection />);
    const first = yearOf(useAppStore.getState().profile.creationDate);
    expect(screen.getByTestId("exit-summary")).toBeInTheDocument();
    for (let y = first; y <= first + 4; y += 1) expect(screen.getByTestId(`exit-year-${y}`)).toBeInTheDocument();
    for (const name of ["Calendrier de sortie", "Projection des encaissements", "Dates clés"]) {
      expect(screen.getByRole("region", { name })).toBeInTheDocument();
    }
    expect(screen.getByText(/Deux années civiles de suite/)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Et si le change bouge ?" })).toBeInTheDocument();
    expect(screen.getByTestId("fx-note")).toHaveTextContent("taux saisi dans Réglages");
  });

  it("stores the accountant meeting date", async () => {
    render(<CalendarSection />);
    const input = screen.getByLabelText("Date du RDV comptable");
    await userEvent.clear(input);
    await userEvent.type(input, "2027-05-04");
    expect(useAppStore.getState().bascule.accountantMeetingDate).toBe("2027-05-04");
  });

  it("adds a projection segment and a lag through the drawer", async () => {
    const source = useAppStore.getState().sources[0];
    useAppStore.setState((s) => ({ bascule: { ...s.bascule, projections: [] } }));
    render(<CalendarSection />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une projection" }));
    const dialog = screen.getByRole("dialog", { name: "Projection" });
    await userEvent.selectOptions(within(dialog).getByLabelText("Source"), source.id);
    await userEvent.type(within(dialog).getByLabelText("Montant mensuel"), "2000");
    await userEvent.selectOptions(within(dialog).getByLabelText("Décalage de paiement"), "1");
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    const projection = useAppStore.getState().bascule.projections.find((p) => p.sourceId === source.id);
    expect(projection?.lagMonths).toBe(1);
    expect(projection?.segments[0]).toMatchObject({ monthlyAmount: 2000, to: null });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("removes a segment", async () => {
    render(<CalendarSection />);
    const before = useAppStore.getState().bascule.projections.flatMap((p) => p.segments).length;
    await userEvent.click(screen.getAllByRole("button", { name: "Supprimer la période" })[0]);
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la suppression" }));
    expect(useAppStore.getState().bascule.projections.flatMap((p) => p.segments).length).toBe(before - 1);
  });
});
