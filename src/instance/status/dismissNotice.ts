import { instanceStatusStore } from "./instanceStatus.store";

export function dismissNotice(): void {
  instanceStatusStore.setState({ notice: null });
}
