import type { AssetInput } from "../../../domain/assets";

export interface AssetCreateFormProps {
  today: string;
  onSubmit: (input: AssetInput) => boolean;
  onCancel: () => void;
}
