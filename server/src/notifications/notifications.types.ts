import type { EmailMessage, PushPayload } from "../shared";

export interface PushTarget {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface PushOutcome {
  ok: boolean;
  status: number;
  gone: boolean;
}

export interface MailOutcome {
  ok: boolean;
  detail: string;
}

export interface PushSender {
  send(subscription: PushTarget, payload: PushPayload): Promise<PushOutcome>;
}

export interface MailSender {
  send(to: string, message: EmailMessage): Promise<MailOutcome>;
}

export interface NotificationServices {
  push: PushSender;
  mail: MailSender;
}
