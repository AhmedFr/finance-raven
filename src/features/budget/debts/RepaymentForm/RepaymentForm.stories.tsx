import type { Meta, StoryObj } from "@storybook/react-vite";
import { RepaymentForm } from "./RepaymentForm";

const meta = { title: "Budget/RepaymentForm", component: RepaymentForm, args: { defaultDate: "2026-12-15", onSubmit: () => {} } } satisfies Meta<typeof RepaymentForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
