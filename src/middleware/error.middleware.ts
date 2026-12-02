import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const sendError = (status: number, message: string) =>
    res.status(status).json({ success: false, message });

  if (err instanceof AppError) {
    return sendError(err.statusCode, err.message);
  }

  if (
    err instanceof Error &&
    (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError")
  ) {
    return sendError(401, "Unauthorized");
  }

  const pgCode = (err as { code?: string } | null)?.code;
  if (pgCode === "22P02" || pgCode === "23502" || pgCode === "23514") {
    return sendError(400, "Invalid request data");
  }
  if (pgCode === "23505") {
    return sendError(409, "Resource already exists");
  }

  console.error(err);
  return sendError(500, "Internal server error");
};