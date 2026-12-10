import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProgressBar } from "./ProgressBar";

const meta = { title: "Caisses/ProgressBar", component: ProgressBar, args: { ratio: 0.4, label: "Précaution" } } satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Full: Story = { args: { ratio: 1 } };
