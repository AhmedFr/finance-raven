import type { Meta, StoryObj } from "@storybook/react-vite";
import { UnallocatedCard } from "./UnallocatedCard";

const meta = {
  title: "Caisses/UnallocatedCard",
  component: UnallocatedCard,
  args: { money: { accountsTotal: 5000, allocated: 3000, unallocated: 2000, missingAccounts: 0 } },
} satisfies Meta<typeof UnallocatedCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Negative: Story = { args: { money: { accountsTotal: 1000, allocated: 1500, unallocated: -500, missingAccounts: 1 } } };
