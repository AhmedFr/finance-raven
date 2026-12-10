import type { Meta, StoryObj } from "@storybook/react-vite";
import { NO_FILTERS } from "../filters";
import { TransactionFilters } from "./TransactionFilters";

const meta = {
  title: "Donnees/TransactionFilters",
  component: TransactionFilters,
  args: {
    accounts: [{ id: "a", bank: "Wise", label: "Wise EUR", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null }],
    value: NO_FILTERS,
    onChange: () => {},
  },
} satisfies Meta<typeof TransactionFilters>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
