import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { JournalEvent } from "../../../../domain/journal/journal.types";
import { CONTROLE_NOW, EVENT, seedControle } from "../../testing/controleFixtures";
import { JournalScreen } from "./JournalScreen";

const saveFile = vi.hoisted(() => vi.fn().mockResolvedValue(true));
vi.mock("../../../../lib/download", () => ({ saveFile }));

const EDIT: JournalEvent = {
  id: "ev2", at: "2026-12-12T11:00:00.000Z", kind: "entry_edited", summary: "Encaissement modifié : Mission octobre", subjectId: "r1",
  changes: [{ field: "Montant", before: "2 400 €", after: "2 500 €" }],
};
const DELETE: JournalEvent = { id: "ev3", at: "2026-12-14T08:00:00.000Z", kind: "entry_deleted", summary: "Encaissement supprimé : Acme", subjectId: "r9", changes: [] };

beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: CONTROLE_NOW }));
afterEach(() => { cleanup(); vi.useRealTimers(); saveFile.mockClear(); });

const listed = () => within(screen.getByTestId("journal-list")).getAllByTestId("journal-event");

describe("JournalScreen", () => {
  it("lists events newest first with the before and after of an edit", () => {
    seedControle({ events: [EVENT, EDIT, DELETE] });
    render(<JournalScreen />);
    expect(listed().map((li) => li.textContent)).toEqual([
      expect.stringContaining("Acme"), expect.stringContaining("Montant : 2 400 € → 2 500 €"), expect.stringContaining("Mission octobre"),
    ]);
  });

  it("filters by kind, by search and by dates", async () => {
    seedControle({ events: [EVENT, EDIT, DELETE] });
    render(<JournalScreen />);
    await userEvent.selectOptions(screen.getByLabelText("Type"), "entry_edited");
    expect(listed()).toHaveLength(1);
    await userEvent.selectOptions(screen.getByLabelText("Type"), "all");
    await userEvent.type(screen.getByLabelText("Rechercher"), "acme");
    expect(listed()).toHaveLength(1);
    await userEvent.clear(screen.getByLabelText("Rechercher"));
    await userEvent.type(screen.getByLabelText("Du"), "2026-12-11");
    expect(listed()).toHaveLength(2);
    await userEvent.type(screen.getByLabelText("Au"), "2026-12-12");
    expect(listed()).toHaveLength(1);
  });

  it("exports the filtered list as a CSV", async () => {
    seedControle({ events: [EVENT, EDIT] });
    render(<JournalScreen />);
    await userEvent.type(screen.getByLabelText("Rechercher"), "modifié");
    await userEvent.click(screen.getByRole("button", { name: "Exporter le journal" }));
    const [name, content, type] = saveFile.mock.calls[0];
    expect(name).toBe("journal.csv");
    expect(type).toBe("text/csv");
    expect(String(content)).toContain("Encaissement modifié");
    expect(String(content)).not.toContain("Encaissement créé :");
  });

  it("explains an empty journal and the dropped counter", () => {
    seedControle({ dropped: 3 });
    render(<JournalScreen />);
    expect(screen.getByText("Aucun événement pour l'instant.")).toBeInTheDocument();
    expect(screen.getByTestId("journal-dropped")).toHaveTextContent("3 événements plus anciens");
    expect(screen.getByRole("button", { name: "Exporter le journal" })).toBeDisabled();
  });
});
