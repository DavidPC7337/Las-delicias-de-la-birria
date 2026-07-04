import { verifyToken } from "../lib/jwt";
import type { AuthResult, AuthType } from "../types/authTypes";

const getTokenFromCookie = (request: Request): string | null => {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/(?:^|;\s*)token=([^;]*)/);
  return match ? match[1] : null;
};

export const authMiddleware = (request: Request): AuthResult => {
  let token: string | null = getTokenFromCookie(request);

  if (!token) {
    const authHeader = request.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }
  }

  if (!token) {
    return { valid: false, error: "NO_TOKEN" };
  }

  try {
    const payload = verifyToken(token) as AuthType;
    return { valid: true, payload };
  } catch (err) {
    return { valid: false, error: "INVALID_TOKEN" };
  }
};
