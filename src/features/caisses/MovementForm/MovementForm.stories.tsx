import type { Meta, StoryObj } from "@storybook/react-vite";
import { MovementForm } from "./MovementForm";

const meta = { title: "Caisses/MovementForm", component: MovementForm, args: { today: "2026-12-10", onAdd: () => {} } } satisfies Meta<typeof MovementForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
