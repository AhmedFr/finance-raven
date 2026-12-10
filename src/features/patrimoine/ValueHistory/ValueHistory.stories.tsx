import type { Meta, StoryObj } from "@storybook/react-vite";
import { ASSET_FIXTURE } from "../testing/patrimoineFixtures";
import { ValueHistory } from "./ValueHistory";

const meta = { title: "Patrimoine/ValueHistory", component: ValueHistory } satisfies Meta<typeof ValueHistory>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { values: ASSET_FIXTURE.valueHistory, onRemove: () => {} } };
export const LastValue: Story = { args: { values: ASSET_FIXTURE.valueHistory.slice(0, 1), onRemove: () => {} } };
