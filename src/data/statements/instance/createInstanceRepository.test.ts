import { describe, expect, it, vi } from "vitest";
import { STATEMENTS_API_PATHS } from "../../../instance/api/statementsContract";
import { EMPTY_STATEMENTS_DATA } from "../emptyStatementsData";
import { account, batch, mapping, statement, transaction } from "../testing/statementsFixtures";
import { bytesToBase64 } from "./base64";
import { createInstanceRepository } from "./createInstanceRepository";

function fakeFetch(responses: Record<string, unknown>) {
  return vi.fn(async (path: string, init?: RequestInit) => {
    const key = `${init?.method} ${path}`;
    if (!(key in responses)) return new Response(JSON.stringify({ error: "not_found" }), { status: 404 });
    const body = responses[key];
    return body === null ? new Response(null, { status: 204 }) : new Response(JSON.stringify(body), { status: 200 });
  });
}

const call = (fetchMock: ReturnType<typeof fakeFetch>, index = 0) => {
  const [path, init] = fetchMock.mock.calls[index] as [string, RequestInit];
  return { path, method: init.method, body: init.body ? JSON.parse(String(init.body)) : undefined };
};

describe("instance repository", () => {
  it("reads lists through the contract paths", async () => {
    const fetchMock = fakeFetch({
      "GET /api/accounts": { accounts: [account()] },
      "GET /api/statements": { statements: [statement()] },
      "GET /api/transactions": { transactions: [transaction()] },
      "GET /api/balances": { balances: [] },
      "GET /api/mappings": { mappings: [mapping()] },
      "GET /api/statements-data": EMPTY_STATEMENTS_DATA,
    });
    const repo = createInstanceRepository(fetchMock as unknown as typeof fetch);
    expect(repo.kind).toBe("instance");
    expect(await repo.listAccounts()).toEqual([account()]);
    expect(await repo.listStatements()).toEqual([statement()]);
    expect(await repo.listTransactions()).toEqual([transaction()]);
    expect(await repo.listBalances()).toEqual([]);
    expect(await repo.listMappings()).toEqual([mapping()]);
    expect(await repo.exportAll()).toEqual(EMPTY_STATEMENTS_DATA);
  });

  it("upserts accounts and mappings and removes accounts", async () => {
    const fetchMock = fakeFetch({
      "PUT /api/accounts/a1": null,
      "PUT /api/mappings/m1": null,
      "DELETE /api/accounts/a1": { removed: false },
    });
    const repo = createInstanceRepository(fetchMock as unknown as typeof fetch);
    expect(await repo.saveAccount(account())).toEqual(account());
    expect(await repo.saveMapping(mapping())).toEqual(mapping());
    expect(await repo.removeAccount("a1")).toBe(false);
    expect(call(fetchMock, 0)).toMatchObject({ method: "PUT", body: account() });
  });

  it("sends the file base64 encoded and marks the statement as having a file", async () => {
    const fetchMock = fakeFetch({ "POST /api/statements/import": { inserted: 2, skipped: 1 } });
    const repo = createInstanceRepository(fetchMock as unknown as typeof fetch);
    const bytes = new Uint8Array([104, 105, 255]);
    const outcome = await repo.commitImport(batch({ file: { bytes, mime: "text/csv" } }));
    expect(outcome).toEqual({ inserted: 2, skipped: 1 });
    const sent = call(fetchMock);
    expect(sent.path).toBe(STATEMENTS_API_PATHS.statementsImport);
    expect(sent.body.file).toEqual({ base64: bytesToBase64(bytes), mime: "text/csv" });
    expect(sent.body.statement.hasFile).toBe(true);
  });

  it("sends a null file when none is kept", async () => {
    const fetchMock = fakeFetch({ "POST /api/statements/import": { inserted: 0, skipped: 0 } });
    await createInstanceRepository(fetchMock as unknown as typeof fetch).commitImport(batch());
    expect(call(fetchMock).body.file).toBeNull();
    expect(call(fetchMock).body.statement.hasFile).toBe(false);
  });

  it("patches transactions only when there is something to patch", async () => {
    const fetchMock = fakeFetch({ "PATCH /api/transactions": null });
    const repo = createInstanceRepository(fetchMock as unknown as typeof fetch);
    await repo.patchTransactions([]);
    expect(fetchMock).not.toHaveBeenCalled();
    await repo.patchTransactions([{ id: "t1", patch: { entryId: "e1" } }]);
    expect(call(fetchMock).body).toEqual({ patches: [{ id: "t1", patch: { entryId: "e1" } }] });
  });

  it("fetches rates for a range and replaces all data", async () => {
    const fetchMock = fakeFetch({
      "GET /api/fx/rates?from=2026-11-01&to=2026-11-30": { rates: [{ date: "2026-11-03", currency: "USD", perEur: 1.1 }] },
      "PUT /api/statements-data": null,
    });
    const repo = createInstanceRepository(fetchMock as unknown as typeof fetch);
    expect(await repo.listRates("2026-11-01", "2026-11-30")).toEqual([{ date: "2026-11-03", currency: "USD", perEur: 1.1 }]);
    await repo.replaceAll(EMPTY_STATEMENTS_DATA);
    expect(call(fetchMock, 1)).toMatchObject({ method: "PUT", body: EMPTY_STATEMENTS_DATA });
  });
});
