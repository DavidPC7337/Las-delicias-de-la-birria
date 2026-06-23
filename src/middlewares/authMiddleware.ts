import jwt from "jsonwebtoken";
import { verifyToken } from "../lib/jwt";
import type { AuthResult, AuthType } from "../types/authTypes";

export const authMiddleware = (request: Request): AuthResult => {
  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    return { valid: false, error: "NO_TOKEN" };
  }

  if (!authHeader.startsWith("Bearer ")) {
    return {
      valid: false,
      error: "INVALID_TOKEN_FORMAT",
    };
  }

  const token = authHeader.substring(7);

  try {
    const decoded = verifyToken(token) as AuthType;
    return { valid: true, user: decoded };
  } catch (err) {
    return { valid: false, error: "INVALID_TOKEN" };
  }
};
