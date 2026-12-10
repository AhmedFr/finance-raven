import type { Meta, StoryObj } from "@storybook/react-vite";
import { TotalTargetField } from "./TotalTargetField";

const meta = { title: "Budget/TotalTargetField", component: TotalTargetField, args: { value: 1800, onCommit: () => {} } } satisfies Meta<typeof TotalTargetField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Filled: Story = {};
export const Empty: Story = { args: { value: null } };
