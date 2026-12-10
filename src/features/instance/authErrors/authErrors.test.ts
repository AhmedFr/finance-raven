import { describe, expect, it, vi } from "vitest";
import { describeImportError, describeLoginError, describeSetupError } from "./authErrors";

vi.mock("../../../instance", async () => (await import("../testing/instanceMock")).instanceModule);

const { makeApiError } = await import("../testing/instanceMock");

describe("authErrors", () => {
  it("maps login errors", () => {
    expect(describeLoginError(makeApiError(401, "invalid_credentials"), "password")).toBe("E-mail ou mot de passe incorrect.");
    expect(describeLoginError(makeApiError(429, "rate_limited", "x", 600), "password")).toBe("Trop de tentatives. Réessaie dans 10 minutes.");
    expect(describeLoginError(makeApiError(429, "rate_limited", "x", 30), "password")).toBe("Trop de tentatives. Réessaie dans 1 minute.");
    expect(describeLoginError(makeApiError(0, "network"), "password")).toBe("Instance injoignable. Vérifie ta connexion.");
    expect(describeLoginError(new Error("cancel"), "passkey")).toContain("passkey");
  });

  it("maps setup and import errors", () => {
    expect(describeSetupError(makeApiError(403, "setup_token_invalid"))).toBe("Code d'installation incorrect.");
    expect(describeImportError(makeApiError(0, "network"))).toBe("Hors ligne : import impossible.");
    expect(describeImportError(makeApiError(400, "invalid_backup", "Sauvegarde invalide."))).toBe("Sauvegarde invalide.");
  });
});
