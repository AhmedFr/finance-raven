import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { ImportSummary } from "./ImportSummary";

const meta = {
  title: "Donnees/ImportSummary",
  component: ImportSummary,
  args: { totals: { inserted: 4, duplicates: 2, transfers: 1 }, onRestart: () => {} },
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof ImportSummary>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
