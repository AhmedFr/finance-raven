import { afterEach, describe, expect, it } from "vitest";
import { restoreFocus, trapTarget } from "./tourFocus";

afterEach(() => { document.body.innerHTML = ""; });

const build = () => {
  document.body.innerHTML = '<button id="out">out</button><div id="d" tabindex="-1"><button id="a">a</button><button id="b">b</button></div>';
  return { d: document.getElementById("d")!, a: document.getElementById("a")!, b: document.getElementById("b")!, out: document.getElementById("out")! };
};

describe("trapTarget", () => {
  it("wraps forward from the last and backward from the first", () => {
    const { d, a, b } = build();
    expect(trapTarget(d, b, false)).toBe(a);
    expect(trapTarget(d, a, true)).toBe(b);
  });

  it("lets the browser move focus in the middle", () => {
    const { d, a } = build();
    expect(trapTarget(d, a, false)).toBeNull();
  });

  it("pulls focus back in from outside or from the dialog itself", () => {
    const { d, a, b, out } = build();
    expect(trapTarget(d, out, false)).toBe(a);
    expect(trapTarget(d, d, true)).toBe(b);
  });
});

describe("restoreFocus", () => {
  it("focuses the origin when it is still in the page", () => {
    const { out } = build();
    restoreFocus(out);
    expect(document.activeElement).toBe(out);
  });

  it("falls back to the main heading", () => {
    document.body.innerHTML = '<main><h1 tabindex="-1">Titre</h1></main>';
    restoreFocus(null);
    expect(document.activeElement).toBe(document.querySelector("h1"));
  });

  it("gives the heading a tabindex when it has none", () => {
    document.body.innerHTML = "<main><h1>Titre</h1></main>";
    restoreFocus(null);
    expect(document.activeElement).toBe(document.querySelector("h1"));
    expect(document.querySelector("h1")?.getAttribute("tabindex")).toBe("-1");
  });

  it("falls back to main when there is no heading", () => {
    document.body.innerHTML = "<main>x</main>";
    restoreFocus(null);
    expect(document.activeElement).toBe(document.querySelector("main"));
  });
});
