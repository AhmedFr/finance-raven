import type { Meta, StoryObj } from "@storybook/react-vite";
import { BrandLogo } from "./BrandLogo";

const meta = { title: "Components/BrandLogo", component: BrandLogo, args: { label: "YouTube Premium" } } satisfies Meta<typeof BrandLogo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Gallery: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
      {["Railway", "Hostinger", "YouTube Premium", "Google One", "Bouygues Telecom", "UGC Illimité", "Cotisation carte LCL", "Assurup RC Pro", "Spotify", "Netflix", "Claude", "Salle de sport"].map((name) => (
        <BrandLogo key={name} label={name} />
      ))}
    </div>
  ),
};
