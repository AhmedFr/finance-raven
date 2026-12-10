import type { Meta, StoryObj } from "@storybook/react-vite";
import { ExpenseLinkSection } from "./ExpenseLinkSection";

const meta = {
  title: "Donnees/ExpenseLinkSection",
  component: ExpenseLinkSection,
  args: { linkedLabel: null, suggestions: [{ id: "s1", targetLabel: "Spotify" }], onUnlink: () => {}, onLink: () => {}, onCreatePurchase: () => {} },
} satisfies Meta<typeof ExpenseLinkSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Suggestions: Story = {};
export const Linked: Story = { args: { linkedLabel: "Spotify" } };
