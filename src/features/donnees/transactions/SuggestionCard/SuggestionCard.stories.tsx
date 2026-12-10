import type { Meta, StoryObj } from "@storybook/react-vite";
import { TRANSACTION_FIXTURE } from "../TransactionRow/TransactionRow.fixtures";
import { SuggestionCard } from "./SuggestionCard";
import { ENTRY_FIXTURE, RECEIPT_FIXTURE, TAX_FIXTURE } from "./SuggestionCard.fixtures";

const meta = {
  title: "Donnees/SuggestionCard",
  component: SuggestionCard,
  args: { suggestion: RECEIPT_FIXTURE, transaction: TRANSACTION_FIXTURE, entry: ENTRY_FIXTURE, onConfirm: () => {} },
} satisfies Meta<typeof SuggestionCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Receipt: Story = {};
export const TaxPayment: Story = { args: { suggestion: TAX_FIXTURE, entry: null, transaction: { ...TRANSACTION_FIXTURE, amount: -1234 } } };
