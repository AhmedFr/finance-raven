import type { Entry } from "../model.types";

export const isLatePlanned = (entry: Entry, today: string): boolean => entry.status === "prevu" && entry.date < today;

export const moveLatePlanned = (entries: Entry[], today: string): Entry[] =>
  entries.map((entry) => (isLatePlanned(entry, today) ? { ...entry, date: today } : entry));
