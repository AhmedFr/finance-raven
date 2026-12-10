import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { NET_WORTH_FIXTURE } from "../testing/patrimoineFixtures";
import { AccountsCard } from "./AccountsCard";

const meta = {
  title: "Patrimoine/AccountsCard",
  component: AccountsCard,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof AccountsCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { lines: NET_WORTH_FIXTURE.accounts } };
export const Empty: Story = { args: { lines: [] } };
