import { createTransport } from "nodemailer";
import { describe, expect, it } from "vitest";
import { createMailSender } from "./mailSender";

const message = { subject: "Sujet", text: "Texte", html: "<p>Texte</p>" };

describe("mail sender", () => {
  it("sends through a transport", async () => {
    const transport = createTransport({ jsonTransport: true });
    const sender = createMailSender(null, transport);
    const outcome = await sender.send("moi@example.test", message);
    expect(outcome).toEqual({ ok: true, detail: "moi@example.test" });
  });

  it("builds the message with the configured sender", async () => {
    const transport = createTransport({ jsonTransport: true });
    const sent: string[] = [];
    const spy = {
      sendMail: async (options: Parameters<typeof transport.sendMail>[0]) => {
        sent.push(`${options.from}|${options.to}|${options.subject}`);
        return transport.sendMail(options);
      },
    };
    const smtp = { host: "mailpit", port: 1025, secure: false, user: null, pass: null, from: "finance-raven <n@example.test>" };
    await createMailSender(smtp, spy as never).send("moi@example.test", message);
    expect(sent).toEqual(["finance-raven <n@example.test>|moi@example.test|Sujet"]);
  });

  it("reports a transport error without throwing", async () => {
    const failing = { sendMail: async () => Promise.reject(new Error("refused")) };
    expect(await createMailSender(null, failing as never).send("a@example.test", message)).toEqual({ ok: false, detail: "refused" });
  });

  it("is not available without SMTP", async () => {
    const outcome = await createMailSender(null).send("a@example.test", message);
    expect(outcome.ok).toBe(false);
  });
});
