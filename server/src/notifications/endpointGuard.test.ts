import { describe, expect, it } from "vitest";
import { isEndpointReachable, isForbiddenAddress, isForbiddenEndpointHost } from "./endpointGuard";

describe("endpoint guard", () => {
  it("flags loopback, private, link-local, CGNAT and unspecified addresses", () => {
    const forbidden = [
      "127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1", "100.127.1.1", "0.0.0.0",
      "::1", "::", "fc00::1", "fd12:3456::1", "fe80::1", "::ffff:127.0.0.1", "::ffff:7f00:1", "::ffff:10.0.0.1",
    ];
    for (const address of forbidden) expect(isForbiddenAddress(address), address).toBe(true);
  });

  it("accepts public addresses", () => {
    for (const address of ["8.8.8.8", "172.32.0.1", "100.128.0.1", "2606:4700::1111", "::ffff:8.8.8.8"]) {
      expect(isForbiddenAddress(address), address).toBe(false);
    }
  });

  it("refuses non https, literal private hosts and internal names", () => {
    const refused = [
      "http://push.example.test/x", "https://127.0.0.1/x", "https://169.254.169.254/latest", "https://[::1]/x", "https://[fd00::1]/x",
      "https://localhost/x", "https://postgres:5432/", "https://db.internal/x", "not a url",
    ];
    for (const endpoint of refused) expect(isForbiddenEndpointHost(endpoint), endpoint).toBe(true);
    expect(isForbiddenEndpointHost("https://fcm.googleapis.com/fcm/send/abc")).toBe(false);
  });

  it("checks every resolved address", async () => {
    const endpoint = "https://push.example.test/x";
    expect(await isEndpointReachable(endpoint, async () => ["8.8.8.8"])).toBe(true);
    expect(await isEndpointReachable(endpoint, async () => ["8.8.8.8", "10.0.0.5"])).toBe(false);
    expect(await isEndpointReachable(endpoint, async () => [])).toBe(false);
    expect(await isEndpointReachable(endpoint, async () => Promise.reject(new Error("nxdomain")))).toBe(false);
  });
});
