import type { Response } from "express";

type SendResponsePayload<T = unknown> = {
  message: string;
  data?: T | undefined;
};

export const sendResponse = <T>(
  res: Response,
  status: number,
  { message, data }: SendResponsePayload<T>,
) => res.status(status).json({ success: true, message, data });