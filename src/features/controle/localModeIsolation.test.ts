import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOTS = [join(__dirname), join(__dirname, "../../data/control")];
const INSTANCE_IMPORT = /(?:from|import)\s*\(?\s*["']([^"']*instance[^"']*)["']/g;
const ALLOWED_STATIC = ["instance/api/declarationsContract", "instance/status/useInstanceStatus", "instance/status/instanceStatus.types"];

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "instance" ? [] : sources(path);
    return /\.(ts|tsx)$/.test(name) && !/\.(test|stories)\./.test(name) ? [path] : [];
  });
}

describe("controle local mode isolation", () => {
  it("imports from the instance folders only the contract and the status hook at module load", () => {
    const offenders: string[] = [];
    for (const file of ROOTS.flatMap(sources)) {
      const text = readFileSync(file, "utf8");
      for (const match of text.matchAll(INSTANCE_IMPORT)) {
        const target = match[1];
        const dynamic = text.includes(`import("${target}")`);
        if (!dynamic && !ALLOWED_STATIC.some((a) => target.endsWith(a))) offenders.push(`${file}: ${target}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("reaches the upload module only through a dynamic import", () => {
    const text = readFileSync(join(__dirname, "../../data/control/storeProof.ts"), "utf8");
    expect(text).toContain('await import("./instance/uploadProof")');
    expect(text).not.toMatch(/^import .*instance\/uploadProof/m);
  });
});
