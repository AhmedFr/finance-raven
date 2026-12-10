import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TransferList } from "./TransferList";

const label = (id: string) => ({ a: "Compte pro", b: "Livret" })[id] ?? id;

describe("TransferList", () => {
  it("lists grouped transfers", () => {
    render(<TransferList accountLabel={label} transfers={[{ fromAccountId: "a", toAccountId: "b", amount: 500, envelopeIds: ["e"] }]} />);
    expect(screen.getByTestId("transfer-line")).toHaveTextContent("Compte pro vers Livret");
  });
  it("explains when nothing has to move", () => {
    render(<TransferList accountLabel={label} transfers={[]} />);
    expect(screen.getByText("Aucun virement : l'argent reste sur le compte.")).toBeInTheDocument();
    expect(screen.queryByTestId("transfer-line")).toBeNull();
  });
});
