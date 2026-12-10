import type { Meta, StoryObj } from "@storybook/react-vite";
import { TransferList } from "./TransferList";

const meta = {
  title: "Caisses/TransferList",
  component: TransferList,
  args: {
    accountLabel: (id: string) => (id === "a" ? "Compte pro" : "Livret"),
    transfers: [{ fromAccountId: "a", toAccountId: "b", amount: 1250, envelopeIds: ["e"] }],
  },
} satisfies Meta<typeof TransferList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { transfers: [] } };
