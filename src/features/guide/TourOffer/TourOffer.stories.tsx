import type { Meta, StoryObj } from "@storybook/react-vite";
import { TourOffer } from "./TourOffer";

const meta = { title: "Guide/TourOffer", component: TourOffer } satisfies Meta<typeof TourOffer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
