import type { Meta, StoryObj } from "@storybook/react-vite";
import { CreateEntryForm } from "./CreateEntryForm";
import { DRAFT_FIXTURE, SOURCES_FIXTURE } from "./CreateEntryForm.fixtures";

const meta = {
  title: "Donnees/CreateEntryForm",
  component: CreateEntryForm,
  args: { draft: DRAFT_FIXTURE, sources: SOURCES_FIXTURE, onSubmit: () => {} },
} satisfies Meta<typeof CreateEntryForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoSourceGuessed: Story = { args: { draft: { ...DRAFT_FIXTURE, sourceId: null } } };
