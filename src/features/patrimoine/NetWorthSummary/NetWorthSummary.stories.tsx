import type { Meta, StoryObj } from "@storybook/react-vite";
import { NET_WORTH_FIXTURE } from "../testing/patrimoineFixtures";
import { NetWorthSummary } from "./NetWorthSummary";

const meta = { title: "Patrimoine/NetWorthSummary", component: NetWorthSummary } satisfies Meta<typeof NetWorthSummary>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { netWorth: NET_WORTH_FIXTURE } };
export const AllAccountsKnown: Story = { args: { netWorth: { ...NET_WORTH_FIXTURE, missingAccounts: 0 } } };
