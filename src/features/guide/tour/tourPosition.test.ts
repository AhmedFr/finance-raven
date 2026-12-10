import { describe, expect, it } from "vitest";
import { placeDialog } from "./tourPosition";

const dialog = { width: 360, height: 200 };

describe("placeDialog", () => {
  it("centres the dialog without anchor", () => {
    expect(placeDialog({ anchor: null, dialog, viewport: { width: 1280, height: 800 }, desktop: true })).toEqual({ top: 300, left: 460 });
  });

  it("places the dialog right of the anchor on desktop", () => {
    const anchor = { top: 100, left: 0, width: 256, height: 120 };
    expect(placeDialog({ anchor, dialog, viewport: { width: 1280, height: 800 }, desktop: true })).toEqual({ top: 100, left: 272 });
  });

  it("clamps vertically on desktop", () => {
    const anchor = { top: 760, left: 0, width: 256, height: 30 };
    expect(placeDialog({ anchor, dialog, viewport: { width: 1280, height: 800 }, desktop: true }).top).toBe(584);
  });

  it("places the dialog above an anchor in the lower half on mobile", () => {
    const anchor = { top: 780, left: 20, width: 80, height: 56 };
    expect(placeDialog({ anchor, dialog, viewport: { width: 390, height: 844 }, desktop: false })).toEqual({ top: 564, left: 16 });
  });

  it("places the dialog below an anchor in the upper half on mobile", () => {
    const anchor = { top: 100, left: 150, width: 90, height: 40 };
    expect(placeDialog({ anchor, dialog: { width: 300, height: 200 }, viewport: { width: 390, height: 844 }, desktop: false })).toEqual({ top: 156, left: 45 });
  });

  it("keeps the dialog inside a narrow viewport", () => {
    const anchor = { top: 100, left: 340, width: 40, height: 40 };
    const { left } = placeDialog({ anchor, dialog: { width: 300, height: 200 }, viewport: { width: 360, height: 700 }, desktop: false });
    expect(left).toBe(44);
  });
});
