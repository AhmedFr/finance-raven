import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScreenHeader } from "./ScreenHeader";

const meta = { title: "Components/ScreenHeader", component: ScreenHeader, args: { eyebrow: "BNC libéral (SSI)", title: "Impôts" } } satisfies Meta<typeof ScreenHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIntro: Story = { args: { intro: <p>Ce que tu paieras en cotisations et en impôt sur le revenu.</p> } };
