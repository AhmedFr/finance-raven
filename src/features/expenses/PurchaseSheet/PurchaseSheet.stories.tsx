import type { Meta, StoryObj } from "@storybook/react-vite";
import { PurchaseSheet } from "./PurchaseSheet";

const meta = { title: "Expenses/PurchaseSheet", component: PurchaseSheet, args: { state: { mode: "new" }, defaultDate: "2026-06-15", onClose: () => {} } } satisfies Meta<typeof PurchaseSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
