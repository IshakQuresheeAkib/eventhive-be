import type { Request, RequestHandler, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { eventServices } from "./event.server";

const createEvent = async (req: Request, res: Response) => { 
  try {
    const result = await eventServices.createEvent(req.body);
    return sendResponse(res, 201, {
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    if (error?.message === "Email already registered") {
      return sendResponse(res, 409, {
        success: false,
        message: error?.message,
        error,
      });
    }
    return sendResponse(res, 400, {
      success: false,
      message: "Failed to create user",
      error,
    });
  }
}


export const eventController = {
  createEvent
}