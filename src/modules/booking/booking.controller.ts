import type { Request, RequestHandler, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { bookingServices } from "./booking.service";

const createBooking: RequestHandler = async (req, res) => {
  try {
    console.log("req.user", req.user);
    if (!req.user) {
      return sendResponse(res, 401, {
        success: false,
        message: "Unauthorized",
      });
    }
    if (req.user.role === "organizer" || req.user.role === "attendee") {
      return sendResponse(res, 403, {
        success: false,
        message: "Only organizers can create events",
      });
    }

    const result = await bookingServices.createBooking(req.body, req.user.id);
    return sendResponse(res, 201, {
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: unknown) {
    return sendResponse(res, 404, {
      success: false,
      error,
    });
  }
};

export const bookingController = {
  createBooking,
};
