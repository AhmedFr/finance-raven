import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShareControl } from "./ShareControl";

const meta = {
  title: "Bascule/ShareControl",
  component: ShareControl,
  args: { label: "Part en rémunération", value: 0.4, onChange: () => undefined },
} satisfies Meta<typeof ShareControl>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Zero: Story = { args: { value: 0 } };
