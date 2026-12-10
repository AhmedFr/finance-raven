export interface SetupFormState {
  email: string;
  password: string;
  confirm: string;
  token: string;
}

export type SetupStep = "account" | "passkey";
