import type { Meta, StoryObj } from "@storybook/react-vite";
import { DropZone } from "./DropZone";

const meta = { title: "Donnees/DropZone", component: DropZone, args: { onFiles: () => {} } } satisfies Meta<typeof DropZone>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
