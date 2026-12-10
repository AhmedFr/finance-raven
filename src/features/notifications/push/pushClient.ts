import { notificationsApi } from "../client";
import { bufferToBase64Url, urlBase64ToBytes } from "./applicationServerKey";
import type { PushState } from "./push.types";
import { pushSupported } from "./pushSupport";

async function currentSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.ready;
  return registration.pushManager.getSubscription();
}

export async function currentPushState(): Promise<PushState> {
  if (!pushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  try {
    return (await currentSubscription()) ? "subscribed" : "unsubscribed";
  } catch {
    return "unsupported";
  }
}

export async function subscribePush(publicKey: string, label: string): Promise<PushState> {
  if (!pushSupported()) return "unsupported";
  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "denied" : "unsubscribed";
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToBytes(publicKey) });
  await notificationsApi.addPushSubscription({
    endpoint: subscription.endpoint,
    keys: { p256dh: bufferToBase64Url(subscription.getKey("p256dh")), auth: bufferToBase64Url(subscription.getKey("auth")) },
    label,
  });
  return "subscribed";
}

export async function unsubscribePush(): Promise<PushState> {
  if (!pushSupported()) return "unsupported";
  const subscription = await currentSubscription();
  if (subscription) {
    await notificationsApi.removePushSubscription(subscription.endpoint);
    await subscription.unsubscribe();
  }
  return "unsubscribed";
}
