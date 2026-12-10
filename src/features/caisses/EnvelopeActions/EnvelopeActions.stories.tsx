import type { Meta, StoryObj } from "@storybook/react-vite";
import { EnvelopeActions } from "./EnvelopeActions";

const meta = { title: "Caisses/EnvelopeActions", component: EnvelopeActions, args: { onEdit: () => {}, onDelete: () => {} } } satisfies Meta<typeof EnvelopeActions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
