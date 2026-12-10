import { Toast } from "../../components/Toast";
import { useGuideRequest } from "../navigation";
import { GUIDE_SOON_MESSAGE } from "./GuideStub.constants";

export function GuideStub() {
  const requested = useGuideRequest((s) => s.requestedAt !== null);
  const clear = useGuideRequest((s) => s.clear);
  return requested ? <Toast message={GUIDE_SOON_MESSAGE} onClose={clear} /> : null;
}
