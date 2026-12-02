import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import config from "../config/env";

if (!config.jwt_secret) {
  throw new Error("JWT_SECRET is missing");
}

const jwtSecret = config.jwt_secret;

const generateToken = (payload: JwtPayload) => {
  return jwt.sign(payload, jwtSecret, {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
  });
};

const verifyToken = (token: string) => {
  return jwt.verify(token, jwtSecret);
};

export const jwtHelper = {
  generateToken,
  verifyToken
}