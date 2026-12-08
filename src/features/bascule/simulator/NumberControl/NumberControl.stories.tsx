import type { Meta, StoryObj } from "@storybook/react-vite";
import { NumberControl } from "./NumberControl";

const meta = {
  title: "Bascule/NumberControl",
  component: NumberControl,
  args: { label: "CA de l'année", value: 42000, onCommit: () => undefined, hint: "Calendrier : 42 000 €" },
} satisfies Meta<typeof NumberControl>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Parts: Story = { args: { label: "Parts fiscales", value: 1.5, step: 0.5, hint: undefined } };
