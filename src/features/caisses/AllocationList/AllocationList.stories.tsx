import type { Meta, StoryObj } from "@storybook/react-vite";
import { AllocationList } from "./AllocationList";

const base = { envelopeId: "e1", transactionId: null, entryId: null, taxPaymentRef: null };
const meta = {
  title: "Caisses/AllocationList",
  component: AllocationList,
  args: {
    allocations: [
      { ...base, id: "a", date: "2026-11-06", amount: 750, origin: "split" },
      { ...base, id: "b", date: "2026-11-20", amount: -300, origin: "tax_payment" },
    ],
    onRemove: () => {},
  },
} satisfies Meta<typeof AllocationList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { allocations: [] } };
