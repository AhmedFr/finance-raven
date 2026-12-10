import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { JournalEvent } from "../../../../domain/journal/journal.types";
import { JournalEventItem } from "./JournalEventItem";

const event: JournalEvent = {
  id: "e1", at: "2026-12-10T09:30:00.000Z", kind: "entry_edited", summary: "Encaissement modifié : Mission", subjectId: "x",
  changes: [{ field: "Montant", before: "2 400 €", after: "2 500 €" }],
};

describe("JournalEventItem", () => {
  it("shows the kind, the summary and each change as field, before and after", () => {
    render(<ul><JournalEventItem event={event} /></ul>);
    expect(screen.getByText("Encaissement modifié")).toBeInTheDocument();
    expect(screen.getByText("Encaissement modifié : Mission")).toBeInTheDocument();
    expect(screen.getByText("Montant : 2 400 € → 2 500 €")).toBeInTheDocument();
  });
});
