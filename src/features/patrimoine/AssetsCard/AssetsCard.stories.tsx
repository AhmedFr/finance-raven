import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { NET_WORTH_FIXTURE } from "../testing/patrimoineFixtures";
import { AssetsCard } from "./AssetsCard";

const meta = {
  title: "Patrimoine/AssetsCard",
  component: AssetsCard,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof AssetsCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { lines: NET_WORTH_FIXTURE.assets } };
export const Empty: Story = { args: { lines: [] } };
