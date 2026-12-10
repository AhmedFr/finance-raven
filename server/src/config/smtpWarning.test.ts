import { describe, expect, it } from "vitest";
import { testConfig } from "../../test/testConfig";
import { smtpWarning } from "./smtpWarning";

const smtp = (host: string) => ({ host, port: 1025, secure: false, user: null, pass: null, from: "f <n@example.test>" });

describe("smtp warning", () => {
  it("warns when mailpit is used with a public URL", () => {
    const config = testConfig({ smtp: smtp("mailpit"), publicUrl: new URL("https://finance.example.test") });
    expect(smtpWarning(config)).toMatchObject({ level: "warn", smtpHost: "mailpit", publicHost: "finance.example.test" });
  });

  it("stays quiet for a local URL, a real SMTP host or no SMTP", () => {
    expect(smtpWarning(testConfig({ smtp: smtp("mailpit") }))).toBeNull();
    expect(smtpWarning(testConfig({ smtp: smtp("smtp.example.test"), publicUrl: new URL("https://finance.example.test") }))).toBeNull();
    expect(smtpWarning(testConfig({ smtp: null, publicUrl: new URL("https://finance.example.test") }))).toBeNull();
  });
});
