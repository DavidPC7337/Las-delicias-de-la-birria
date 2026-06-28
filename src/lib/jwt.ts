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
