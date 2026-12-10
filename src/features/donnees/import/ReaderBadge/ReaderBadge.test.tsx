import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const info = vi.hoisted(() => ({ verified: false }));
vi.mock("../../../../domain/statements/readers", () => ({
  readerInfo: () => ({ id: "wise", bank: "Wise", label: "Wise (CSV)", format: "csv", verified: info.verified }),
}));

import { ReaderBadge } from "./ReaderBadge";

describe("ReaderBadge", () => {
  it("shows the detected format and the unverified pill", () => {
    info.verified = false;
    render(<ReaderBadge readerId="wise" />);
    expect(screen.getByTestId("reader-detected")).toHaveTextContent("Format reconnu : Wise (CSV)");
    expect(screen.getByTestId("reader-unverified")).toHaveTextContent("Format à confirmer");
  });
  it("hides the pill for a verified reader", () => {
    info.verified = true;
    render(<ReaderBadge readerId="wise" />);
    expect(screen.queryByTestId("reader-unverified")).not.toBeInTheDocument();
  });
});
