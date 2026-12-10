import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScopeFilter } from "./ScopeFilter";

const meta = { title: "Expenses/ScopeFilter", component: ScopeFilter, args: { value: "tout", onChange: () => {} } } satisfies Meta<typeof ScopeFilter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Pro: Story = { args: { value: "pro" } };
