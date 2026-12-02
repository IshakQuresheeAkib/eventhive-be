import type { RequestHandler } from "express";
import { jwtHelper } from "../utils/jwtHelper";
import { AppError } from "../utils/AppError";
import type { JwtPayload } from "jsonwebtoken";

const verifyToken: RequestHandler = async (req, _res, next) => {
  const rawToken = req.headers.authorization;
  const token = rawToken?.startsWith("Bearer ")
    ? rawToken.slice(7).trim()
    : rawToken?.trim();

  if (!token) {
    throw new AppError(401, "Unauthorized");
  }

  const decoded = jwtHelper.verifyToken(token);
  if (!decoded || typeof decoded === "string") {
    throw new AppError(401, "Unauthorized");
  }

  req.user = decoded as JwtPayload;
  next();
};

export const authMiddleware = {
  verifyToken,
};