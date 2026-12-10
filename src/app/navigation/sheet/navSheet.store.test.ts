import { beforeEach, describe, expect, it } from "vitest";
import { useNavSheet } from "./navSheet.store";

beforeEach(() => useNavSheet.setState({ open: false }));

describe("useNavSheet", () => {
  it("starts closed and follows setOpen", () => {
    expect(useNavSheet.getState().open).toBe(false);
    useNavSheet.getState().setOpen(true);
    expect(useNavSheet.getState().open).toBe(true);
    useNavSheet.getState().setOpen(false);
    expect(useNavSheet.getState().open).toBe(false);
  });
});
