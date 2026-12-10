import type { Meta, StoryObj } from "@storybook/react-vite";
import { SupportedFormats } from "./SupportedFormats";

const meta = { title: "Donnees/SupportedFormats", component: SupportedFormats } satisfies Meta<typeof SupportedFormats>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
