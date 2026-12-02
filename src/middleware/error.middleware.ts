import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";
import { sendResponse } from "../utils/sendResponse";

export const errorMiddleware: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    return sendResponse(res, err.statusCode, {
      success: false,
      message: err.message,
    });
  }

  console.error(err);
  return sendResponse(res, 500, {
    success: false,
    message: "Internal server error",
  });
};