import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TOUR_STEPS } from "../tour.constants";
import { TourDialog } from "./TourDialog";

const [welcome, , pro] = TOUR_STEPS;

const meta = {
  title: "Guide/TourDialog",
  component: TourDialog,
  args: { onPrev: fn(), onNext: fn(), onClose: fn(), total: 8, style: { position: "static" } },
} satisfies Meta<typeof TourDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const First: Story = { args: { index: 0, title: welcome.title, body: welcome.body } };
export const Middle: Story = { args: { index: 2, title: pro.title, body: pro.body } };
export const Last: Story = { args: { index: 7, title: pro.title, body: pro.body } };
