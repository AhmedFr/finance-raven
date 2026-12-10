import type { Meta, StoryObj } from "@storybook/react-vite";
import { ApplyPreview } from "./ApplyPreview";

const meta = { title: "Budget/ApplyPreview", component: ApplyPreview, args: { onApplied: () => {} } } satisfies Meta<typeof ApplyPreview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
