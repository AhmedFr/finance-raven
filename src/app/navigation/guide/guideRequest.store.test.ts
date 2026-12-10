import { beforeEach, describe, expect, it } from "vitest";
import { useGuideRequest } from "./guideRequest.store";

beforeEach(() => useGuideRequest.setState({ requestedAt: null }));

describe("useGuideRequest", () => {
  it("stamps a request then clears it", () => {
    useGuideRequest.getState().request();
    expect(useGuideRequest.getState().requestedAt).toEqual(expect.any(Number));
    useGuideRequest.getState().clear();
    expect(useGuideRequest.getState().requestedAt).toBeNull();
  });
});
