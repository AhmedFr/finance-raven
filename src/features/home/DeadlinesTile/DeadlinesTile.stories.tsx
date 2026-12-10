import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { DeadlinesTile } from "./DeadlinesTile";
import { deadline } from "../testing";

const meta = {
  title: "Accueil/DeadlinesTile",
  component: DeadlinesTile,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof DeadlinesTile>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { deadlines: [deadline(), deadline({ id: "d2", kind: "ir", overdue: true, date: "2026-11-30", title: "Impôt sur le revenu 2025", amount: null })] } };

export const Empty: Story = { args: { deadlines: [] } };
