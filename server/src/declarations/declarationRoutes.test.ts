import { createHash } from "node:crypto";
import { Hono } from "hono";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MAX_PROOF_FILE_BYTES } from "../../../src/instance/api/declarationsContract";
import type { AppEnv } from "../app.types";
import { requireUser, sessionMiddleware } from "../auth";
import { loginAs } from "../../test/loginAs";
import { createTestDb } from "../../test/testDb";
import type { TestDb } from "../../test/testDb";
import { testDeps } from "../../test/testConfig";
import { DECLARATIONS_GUARDED_PREFIXES, createDeclarationRoutes } from "./index";

let t: TestDb;
let app: Hono<AppEnv>;
let cookie: string;

beforeAll(async () => {
  t = await createTestDb();
  const deps = testDeps(t.db);
  app = new Hono<AppEnv>();
  app.use("/api/*", sessionMiddleware(deps));
  for (const prefix of DECLARATIONS_GUARDED_PREFIXES) {
    app.use(prefix, requireUser);
    app.use(`${prefix}/*`, requireUser);
  }
  app.route("/", createDeclarationRoutes(deps));
  cookie = (await loginAs(deps)).cookie;
});
afterAll(async () => {
  await t.close();
});

const PDF = Buffer.from("%PDF-1.4\nproof body");
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("png body")]);

function post(body: unknown, withCookie = true) {
  return app.request("/api/declarations/proofs", {
    method: "POST",
    headers: { "content-type": "application/json", ...(withCookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });
}

function upload(declarationId: string, bytes: Buffer, mime = "application/pdf", fileName = "preuve.pdf") {
  return post({ declarationId, fileName, mime, base64: bytes.toString("base64") });
}

describe("declaration proofs without a session", () => {
  it.each([
    ["GET", "/api/declarations/proofs"],
    ["POST", "/api/declarations/proofs"],
    ["GET", "/api/declarations/proofs/d1"],
    ["DELETE", "/api/declarations/proofs/d1"],
  ])("%s %s answers 401", async (method, path) => {
    const res = await app.request(path, { method, headers: { "content-type": "application/json" }, body: method === "POST" ? "{}" : undefined });
    expect(res.status).toBe(401);
  });
});

describe("declaration proofs", () => {
  it("stores a PDF, computes the sha256 and lists it without bytes", async () => {
    const res = await upload("d-pdf", PDF);
    expect(res.status).toBe(200);
    const stored = await res.json();
    expect(stored).toMatchObject({
      declarationId: "d-pdf",
      fileName: "preuve.pdf",
      mime: "application/pdf",
      size: PDF.length,
      sha256: createHash("sha256").update(PDF).digest("hex"),
    });
    const list = await app.request("/api/declarations/proofs", { headers: { cookie } });
    const body = await list.json();
    expect(body.proofs.find((p: { declarationId: string }) => p.declarationId === "d-pdf")).toEqual(stored);
    expect(JSON.stringify(body)).not.toContain("base64");
  });

  it("downloads the bytes with download headers", async () => {
    await upload("d-dl", PNG, "image/png", "scan é.png");
    const res = await app.request("/api/declarations/proofs/d-dl", { headers: { cookie } });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("content-disposition")).toContain("attachment");
    expect(res.headers.get("content-disposition")).toContain("filename*=UTF-8''scan%20%C3%A9.png");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(Buffer.from(await res.arrayBuffer()).equals(PNG)).toBe(true);
  });

  it("replaces the proof of the same declaration", async () => {
    await upload("d-rep", PDF);
    const second = Buffer.from("%PDF-1.7\nsecond");
    const res = await upload("d-rep", second, "application/pdf", "autre.pdf");
    expect(res.status).toBe(200);
    const list = await (await app.request("/api/declarations/proofs", { headers: { cookie } })).json();
    expect(list.proofs.filter((p: { declarationId: string }) => p.declarationId === "d-rep")).toHaveLength(1);
    const dl = await app.request("/api/declarations/proofs/d-rep", { headers: { cookie } });
    expect(Buffer.from(await dl.arrayBuffer()).equals(second)).toBe(true);
  });

  it("refuses a mime that does not match the bytes", async () => {
    expect((await upload("d-bad", Buffer.from("not a pdf"), "application/pdf")).status).toBe(400);
    expect((await upload("d-bad", PDF, "image/png")).status).toBe(400);
    expect((await upload("d-bad", PDF, "image/jpeg")).status).toBe(400);
    expect((await upload("d-bad", Buffer.from([1, 0, 2]), "text/plain")).status).toBe(400);
  });

  it("accepts text and csv", async () => {
    expect((await upload("d-csv", Buffer.from("a;b\n1;2"), "text/csv", "x.csv")).status).toBe(200);
  });

  it("refuses invalid base64 and invalid bodies", async () => {
    expect((await post({ declarationId: "d", fileName: "a.pdf", mime: "application/pdf", base64: "***" })).status).toBe(400);
    expect((await post({ declarationId: "d", fileName: "a.pdf", mime: "application/zip", base64: "AAAA" })).status).toBe(400);
    expect((await post({})).status).toBe(400);
  });

  it("answers 413 above the size limit", async () => {
    const big = Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(MAX_PROOF_FILE_BYTES)]);
    expect((await upload("d-big", big)).status).toBe(413);
  });

  it("accepts a file exactly at the limit", async () => {
    const edge = Buffer.concat([Buffer.from("%PDF-"), Buffer.alloc(MAX_PROOF_FILE_BYTES - 5)]);
    expect((await upload("d-edge", edge)).status).toBe(200);
  });

  it("deletes a proof and answers 404 afterwards", async () => {
    await upload("d-del", PDF);
    const res = await app.request("/api/declarations/proofs/d-del", { method: "DELETE", headers: { cookie } });
    expect(res.status).toBe(204);
    expect((await app.request("/api/declarations/proofs/d-del", { headers: { cookie } })).status).toBe(404);
    expect((await app.request("/api/declarations/proofs/d-del", { method: "DELETE", headers: { cookie } })).status).toBe(404);
  });
});
