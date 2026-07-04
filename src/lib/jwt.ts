import jwt from "jsonwebtoken";

type PayloadType = {
  id: number;
  accountType: "user" | "client";
  rol?: string;
};

const JWT_SECRET = import.meta.env.JWT_SECRET;
const JWT_EXPIRES = import.meta.env.JWT_EXPIRES;

export const generateToken = (payload: PayloadType) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES,
  });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, JWT_SECRET);
};

export const getTokenMaxAge = (): number => {
  const match = JWT_EXPIRES.match(/^(\d+)([dhms])$/);
  if (!match) return 86400;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers: Record<string, number> = { d: 86400, h: 3600, m: 60, s: 1 };
  return value * (multipliers[unit] || 86400);
};
