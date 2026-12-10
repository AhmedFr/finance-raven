import type { SendResult } from "../../../instance/api/notificationsContract";

export interface TestSectionProps {
  busy: boolean;
  dirty: boolean;
  result: SendResult | null;
  onSend: () => void;
}
