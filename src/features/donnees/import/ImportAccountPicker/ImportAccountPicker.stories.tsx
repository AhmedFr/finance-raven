import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImportAccountPicker } from "./ImportAccountPicker";

const meta = {
  title: "Donnees/ImportAccountPicker",
  component: ImportAccountPicker,
  args: {
    currency: "EUR",
    accounts: [{ id: "a", bank: "Wise", label: "Wise EUR", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null }],
    choice: { mode: "existing", accountId: "a", newId: "n", label: "Wise EUR", scope: "perso" },
    onChange: () => {},
  },
} satisfies Meta<typeof ImportAccountPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Existing: Story = {};
export const NewAccount: Story = { args: { accounts: [], choice: { mode: "new", accountId: "", newId: "n", label: "Wise EUR", scope: "perso" } } };
