import { describe, expect, it } from "vitest";
import type { Entry, Profile } from "../model.types";
import { initialState } from "../../store/defaults";
import { buildExitCalendar } from "./exitCalendar";
import { microNoteOf, microUntilSentence } from "./microStay";

const profile: Profile = { ...initialState("2027-06-01").profile, activity: "bnc_ssi", creationDate: "2027-01-01" };
const UNDER = 10_000;
const OVER = 500_000;

const calendarOf = (revenues: number[]) => {
  const entries: Entry[] = revenues.map((amount, i) => ({
    id: `e${i}`, date: `${2027 + i}-06-15`, sourceId: "s", label: "Mission", amount, currency: "EUR",
    eurReceived: null, status: "prevu", zone: "FR",
  }));
  return buildExitCalendar({
    profile, sources: [], entries, activities: [], receipts: [], accountantMeetingDate: null, today: "2027-06-01",
  });
};

describe("micro stay during the overrun years", () => {
  it("keeps micro until the end of the second year over, then closes it", () => {
    const calendar = calendarOf([UNDER, OVER, OVER, UNDER, UNDER]);
    const notes = calendar.years.slice(0, 4).map((y) => microNoteOf(y.status));
    expect(notes[0]).toBeNull();
    expect(notes[1]).toMatch(/cette année et la suivante/);
    expect(notes[2]).toMatch(/Dernière année en micro/);
    expect(notes[3]).toBe("La micro n'est plus possible.");
    expect(microUntilSentence(calendar.exitDate ?? "", "2027-06-01")).toBe("Tu peux rester en micro jusqu'au 31 décembre 2029.");
  });

  it("never closes micro when the years over are not consecutive", () => {
    const calendar = calendarOf([OVER, UNDER, OVER, UNDER, UNDER]);
    expect(calendar.exitDate).toBeNull();
    expect(calendar.years.map((y) => microNoteOf(y.status)).filter((n) => n?.includes("plus possible") || n?.includes("Dernière"))).toEqual([]);
  });

  it("speaks in the past once the exit date is behind", () => {
    expect(microUntilSentence("2027-01-01", "2027-06-01")).toBe("Tu pouvais rester en micro jusqu'au 31 décembre 2026.");
  });
});
