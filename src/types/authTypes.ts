export type AuthType = {
  id: string;
  rol: string;
};

type AuthSuccess = {
  valid: true;
  user: AuthType;
};

type AuthError = {
  valid: false;
  error: string;
};

export type AuthResult = AuthSuccess | AuthError;
