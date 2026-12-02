import type { Request, RequestHandler } from "express";
import { AppError } from "../../utils/AppError";
import { sendResponse } from "../../utils/sendResponse";
import { bookingServices } from "./booking.service";

const getAuthenticatedUserId = (req: Request): number => {
  if ( !req.user) throw new AppError(401, "Unauthorized");
  return req.user.id;
};

const createBooking: RequestHandler = async (req, res) => {
  const userId = getAuthenticatedUserId(req);

  const result = await bookingServices.createBooking(req.body, userId);
  return sendResponse(res, 201, {
    message: "Tickets booked successfully",
    data: result,
  });
};

const getUserBookings: RequestHandler = async (req, res) => {
  const userId = getAuthenticatedUserId(req);

  const result = await bookingServices.getUserBookings(userId);
  return sendResponse(res, 200, {
    message: "Bookings retrieved successfully",
    data: result,
  });
};

const cancelBooking: RequestHandler = async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const rawId = typeof req.params.id === "string" ? req.params.id : "";

  const result = await bookingServices.cancelBooking(rawId, userId);
  return sendResponse(res, 200, {
    message: "Booking cancelled successfully",
    data: result,
  });
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
