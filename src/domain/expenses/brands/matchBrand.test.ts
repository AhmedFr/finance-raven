import { describe, expect, it } from "vitest";
import { matchBrand } from "./matchBrand";

describe("matchBrand", () => {
  it("matches official SVG brands for common tech and French subscriptions", () => {
    const railway = matchBrand("Railway");
    expect(railway.matched).toBe(true);
    expect(railway.id).toBe("railway");
    expect(railway.path).toBeTruthy();

    const yt = matchBrand("YouTube Premium");
    expect(yt.matched).toBe(true);
    expect(yt.id).toBe("youtube");
    expect(yt.path).toBeTruthy();

    const gOne = matchBrand("Google One 200 Go");
    expect(gOne.matched).toBe(true);
    expect(gOne.id).toBe("google-one");
    expect(gOne.path).toBeTruthy();

    const hostinger = matchBrand("Hostinger");
    expect(hostinger.matched).toBe(true);
    expect(hostinger.path).toBeTruthy();
  });

  it("matches French telecom, cinema, and bank brands", () => {
    expect(matchBrand("Bouygues Telecom").id).toBe("bouygues");
    expect(matchBrand("UGC Illimité").id).toBe("ugc");
    expect(matchBrand("Cotisation carte LCL").id).toBe("lcl");
    expect(matchBrand("Assurup RC Pro").id).toBe("assurup");
  });

  it("produces a deterministic monogram fallback for unknown services", () => {
    const first = matchBrand("Salle Escalade");
    const second = matchBrand("Salle Escalade");
    expect(first.matched).toBe(false);
    expect(first.short).toBe("SE");
    expect(first.path).toBeNull();
    expect(first.bg).toBe(second.bg);
  });
});
