import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { AuthenticatedUser } from "../types/common.types";

export function signAccessToken(payload: AuthenticatedUser): string {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
  };
  return jwt.sign(payload, env.jwtSecret, options);
}

export function verifyAccessToken(token: string): AuthenticatedUser {
  return jwt.verify(token, env.jwtSecret) as AuthenticatedUser;
}
