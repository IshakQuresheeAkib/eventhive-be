import type { RequestHandler } from "express";
import { AppError } from "../../utils/AppError";
import { sendResponse } from "../../utils/sendResponse";
import { bookingServices } from "./booking.service";

const createBooking: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const result = await bookingServices.createBooking(req.body, req.user.id);
  return sendResponse(res, 201, {
    message: "Tickets booked successfully",
    data: result,
  });
};

export const bookingController = {
  createBooking,
};
