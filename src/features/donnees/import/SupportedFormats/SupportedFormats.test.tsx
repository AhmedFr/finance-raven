import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("../../../../domain/statements/readers", () => ({
  READERS: [
    { id: "wise", bank: "Wise", label: "Wise (CSV)", format: "csv", verified: false, source: { title: "t", url: "u", checkedOn: "2026-12-10" } },
    { id: "csv-mapping", bank: "", label: "CSV par colonnes", format: "csv", verified: true, source: { title: "t", url: "u", checkedOn: "2026-12-10" } },
  ],
}));

import { SupportedFormats } from "./SupportedFormats";

describe("SupportedFormats", () => {
  it("lists readers and flags only the unverified ones", () => {
    render(<SupportedFormats />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByText("Format à confirmer")).toHaveLength(1);
  });
});
