import type { Meta, StoryObj } from "@storybook/react-vite";
import { RuleSheet } from "./RuleSheet";

const meta = { title: "Budget/RuleSheet", component: RuleSheet, args: { state: { mode: "new" }, onClose: () => {} } } satisfies Meta<typeof RuleSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
