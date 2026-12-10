export const MAILPIT_URL = process.env.MAILPIT_URL ?? "http://localhost:8025";

export interface MailpitSummary {
  ID: string;
  Subject: string;
  To: Array<{ Address: string }>;
  Snippet: string;
}

export interface MailpitMessage {
  ID: string;
  Subject: string;
  To: Array<{ Address: string }>;
  Text: string;
}

export async function clearMailbox(): Promise<void> {
  const response = await fetch(`${MAILPIT_URL}/api/v1/messages`, { method: "DELETE" });
  if (!response.ok) throw new Error(`Mailpit clear failed with ${response.status}`);
}

export async function listMessages(): Promise<MailpitSummary[]> {
  const response = await fetch(`${MAILPIT_URL}/api/v1/messages`);
  if (!response.ok) throw new Error(`Mailpit list failed with ${response.status}`);
  return ((await response.json()) as { messages: MailpitSummary[] }).messages;
}

export async function readMessage(id: string): Promise<MailpitMessage> {
  const response = await fetch(`${MAILPIT_URL}/api/v1/message/${encodeURIComponent(id)}`);
  if (!response.ok) throw new Error(`Mailpit read failed with ${response.status}`);
  return (await response.json()) as MailpitMessage;
}
