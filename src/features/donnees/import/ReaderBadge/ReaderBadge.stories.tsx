import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReaderBadge } from "./ReaderBadge";

const meta = { title: "Donnees/ReaderBadge", component: ReaderBadge, args: { readerId: "wise" } } satisfies Meta<typeof ReaderBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
