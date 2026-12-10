import { createTransport } from "nodemailer";
import type { Transporter } from "nodemailer";
import type { SmtpConfig } from "../app.types";
import { MAIL_UNAVAILABLE_DETAIL } from "./notifications.constants";
import type { MailSender } from "./notifications.types";

export function createMailSender(smtp: SmtpConfig | null, transport?: Pick<Transporter, "sendMail">): MailSender {
  if (smtp === null && transport === undefined) {
    return { send: async () => ({ ok: false, detail: MAIL_UNAVAILABLE_DETAIL }) };
  }
  const mailer =
    transport ??
    createTransport({
      host: smtp?.host,
      port: smtp?.port,
      secure: smtp?.secure,
      auth: smtp?.user ? { user: smtp.user, pass: smtp.pass ?? "" } : undefined,
    });
  const from = smtp?.from ?? "finance-raven <notifications@localhost>";
  return {
    async send(to, message) {
      try {
        await mailer.sendMail({ from, to, subject: message.subject, text: message.text, html: message.html });
        return { ok: true, detail: to };
      } catch (error) {
        return { ok: false, detail: error instanceof Error ? error.message : "Envoi impossible" };
      }
    },
  };
}
