import { describe, expect, it } from "vitest";
import { isTypingTarget } from "./tourKeyTarget";

describe("isTypingTarget", () => {
  it("is true for input, textarea, select and contenteditable", () => {
    for (const html of ["<input>", "<textarea></textarea>", "<select></select>", '<div contenteditable="true"></div>']) {
      const host = document.createElement("div");
      host.innerHTML = html;
      expect(isTypingTarget(host.firstElementChild)).toBe(true);
    }
  });

  it("is false for buttons and non elements", () => {
    expect(isTypingTarget(document.createElement("button"))).toBe(false);
    expect(isTypingTarget(window)).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});
