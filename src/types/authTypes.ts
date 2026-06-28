import type { UserAccount } from "./userTypes";
import type { ClientAccount } from "./clientTypes";

export type AuthType =
  | {
      id: number;
      accountType: "user";
      rol: string;
    }
  | {
      id: number;
      accountType: "client";
    };

type AuthSuccess = {
  valid: true;
  payload: AuthType;
};

type AuthError = {
  valid: false;
  error: string;
};

export type AuthAccount = UserAccount | ClientAccount;
export type AuthResult = AuthSuccess | AuthError;
