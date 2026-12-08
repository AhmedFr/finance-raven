export interface NumberControlProps {
  label: string;
  value: number;
  onCommit: (value: number) => void;
  min?: number;
  step?: number;
  hint?: string;
}
