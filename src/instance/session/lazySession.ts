import type { instanceSession } from "./instanceSession";

type Session = typeof instanceSession;

const load = async (): Promise<Session> => (await import("./instanceSession")).instanceSession;

export const startInstance = async (...args: Parameters<Session["startInstance"]>) => (await load()).startInstance(...args);
export const submitSetup = async (...args: Parameters<Session["submitSetup"]>) => (await load()).submitSetup(...args);
export const finishSetup = async () => (await load()).finishSetup();
export const submitLogin = async (...args: Parameters<Session["submitLogin"]>) => (await load()).submitLogin(...args);
export const loginWithPasskey = async () => (await load()).loginWithPasskey();
export const registerPasskey = async (...args: Parameters<Session["registerPasskey"]>) => (await load()).registerPasskey(...args);
export const listPasskeys = async () => (await load()).listPasskeys();
export const logout = async () => (await load()).logout();
export const importBackupToInstance = async (...args: Parameters<Session["importBackupToInstance"]>) => (await load()).importBackupToInstance(...args);
