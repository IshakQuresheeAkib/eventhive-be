import type { Response } from "express";

type SendResponsePayload<T = unknown> = {
  success: boolean;
  message: string;
  data?: T | undefined;
  error?: unknown;
};

export const sendResponse = <T>(
  res: Response,
  status: number,
  { success, message, data, error }: SendResponsePayload<T>,
) => {
  const finalMessage =
    !success && error instanceof Error && error.message
      ? error.message
      : message;

  return res.status(status).json({
    success,
    message: finalMessage,
    data,
    error:
      error instanceof Error
        ? { name: error.name, message: error.message }
        : error,
  });
};