import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Account } from "../../../../domain/statements/statements.types";
import type { GroupChoice } from "../flow/importFlow.types";
import { ImportAccountPicker } from "./ImportAccountPicker";

const accounts: Account[] = [
  { id: "a", bank: "Wise", label: "Wise EUR", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null },
  { id: "b", bank: "Wise", label: "Wise USD", currency: "USD", scope: "pro", kind: "courant", openingBalance: null },
];
const existing: GroupChoice = { mode: "existing", accountId: "a", newId: "n", label: "Wise EUR", scope: "perso" };

describe("ImportAccountPicker", () => {
  it("lists accounts of the currency plus a new account option", () => {
    render(<ImportAccountPicker currency="EUR" accounts={accounts} choice={existing} onChange={vi.fn()} />);
    const select = screen.getByTestId("import-account");
    expect(select).toHaveAccessibleName("Compte");
    expect(Array.from((select as HTMLSelectElement).options).map((o) => o.text)).toEqual(["Wise EUR (Wise)", "Nouveau compte"]);
    expect(screen.queryByLabelText("Nom du compte")).not.toBeInTheDocument();
  });
  it("switches to a new account", async () => {
    const onChange = vi.fn();
    render(<ImportAccountPicker currency="EUR" accounts={accounts} choice={existing} onChange={onChange} />);
    await userEvent.selectOptions(screen.getByTestId("import-account"), "Nouveau compte");
    expect(onChange).toHaveBeenCalledWith({ ...existing, mode: "new" });
  });
  it("edits the name and usage of a new account", async () => {
    const onChange = vi.fn();
    render(<ImportAccountPicker currency="EUR" accounts={[]} choice={{ ...existing, mode: "new", accountId: "" }} onChange={onChange} />);
    expect(screen.getByLabelText("Nom du compte")).toHaveValue("Wise EUR");
    expect(screen.getByLabelText("Usage")).toHaveValue("perso");
    await userEvent.selectOptions(screen.getByLabelText("Usage"), "Pro");
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ scope: "pro" }));
  });
});
