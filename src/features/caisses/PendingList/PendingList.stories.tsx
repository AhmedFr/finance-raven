import type { Meta, StoryObj } from "@storybook/react-vite";
import { PendingList } from "./PendingList";

const meta = {
  title: "Caisses/PendingList",
  component: PendingList,
  args: {
    rows: [{ key: "receipt:tx:t1", request: { kind: "receipt", entryId: "e1", transactionId: "t1" }, title: "Mission novembre", date: "2026-11-06", amount: 3000 }],
    onDistribute: () => {},
    onDismiss: () => {},
  },
} satisfies Meta<typeof PendingList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
