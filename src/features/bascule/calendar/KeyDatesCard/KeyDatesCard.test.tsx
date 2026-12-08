import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { KeyDate } from "../../../../domain/exit/exit.types";
import { KeyDatesCard } from "./KeyDatesCard";

const dates: KeyDate[] = [
  { id: "vfl", kind: "vfl_option", date: "2027-09-30", title: "Option versement libératoire", detail: "Avant le 30 septembre", tone: "warn" },
  { id: "tva", kind: "tva_base", date: null, title: "Seuil de TVA", detail: "Franchise en base", tone: "neutral" },
];

describe("KeyDatesCard", () => {
  it("lists the key dates", () => {
    render(<KeyDatesCard keyDates={dates} meetingDate={null} onMeetingDateChange={vi.fn()} />);
    expect(screen.getByRole("region", { name: "Dates clés" })).toBeInTheDocument();
    expect(screen.getByText("Option versement libératoire")).toBeInTheDocument();
    expect(screen.getByText("30 sept. 2027")).toBeInTheDocument();
    expect(screen.getByText("Selon ton CA")).toBeInTheDocument();
  });
  it("puts the meeting date input before the list", () => {
    render(<KeyDatesCard keyDates={dates} meetingDate={null} onMeetingDateChange={vi.fn()} />);
    const input = screen.getByLabelText("Date du RDV comptable");
    const list = screen.getByRole("list");
    expect(input.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it("reports the meeting date and clears it", () => {
    const onChange = vi.fn();
    render(<KeyDatesCard keyDates={[]} meetingDate="2027-03-20" onMeetingDateChange={onChange} />);
    const input = screen.getByLabelText("Date du RDV comptable");
    expect(input).toHaveValue("2027-03-20");
    fireEvent.change(input, { target: { value: "2027-04-02" } });
    expect(onChange).toHaveBeenLastCalledWith("2027-04-02");
    fireEvent.change(input, { target: { value: "" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
});
