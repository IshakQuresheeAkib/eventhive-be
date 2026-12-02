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


  console.error(err);
  return sendError(500, "Internal server error");
};