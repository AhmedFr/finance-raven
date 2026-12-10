import type { Meta, StoryObj } from "@storybook/react-vite";
import { DebtSheet } from "./DebtSheet";

const meta = { title: "Budget/DebtSheet", component: DebtSheet, args: { state: { mode: "new" }, today: "2026-12-15", onClose: () => {} } } satisfies Meta<typeof DebtSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
