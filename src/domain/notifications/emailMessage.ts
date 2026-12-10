import type { AlertItem, EmailMessage } from "./notifications.types";
import { escapeHtml } from "./escapeHtml";

const absolute = (publicUrl: string, url: string) => `${publicUrl.replace(/\/+$/, "")}${url}`;

export function emailMessage(alerts: AlertItem[], publicUrl: string): EmailMessage {
  const subject = alerts.length === 1 ? alerts[0].title : `${alerts.length} alertes finance-raven`;
  const text = alerts
    .map((a) => `${a.title}\n${a.body}\n${absolute(publicUrl, a.url)}`)
    .join("\n\n");
  const items = alerts
    .map((a) => {
      const link = escapeHtml(absolute(publicUrl, a.url));
      return `<li><p><strong>${escapeHtml(a.title)}</strong></p><p>${escapeHtml(a.body)}</p><p><a href="${link}">${link}</a></p></li>`;
    })
    .join("");
  return { subject, text, html: `<ul>${items}</ul>` };
}
