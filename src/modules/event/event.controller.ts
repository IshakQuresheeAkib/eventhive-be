import type { Request, RequestHandler, Response } from "express";
import { AppError } from "../../utils/AppError";
import { sendResponse } from "../../utils/sendResponse";
import { eventServices } from "./event.service";

const createEvent: RequestHandler = async (req, res) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }
  if (req.user.role !== "organizer") {
    throw new AppError(403, "Only organizers can create events");
  }
  const result = await eventServices.createEvent(req.body, req.user.id);
  return sendResponse(res, 201, {
    message: "Event created successfully",
    data: result,
  });
};

const getAllEvents = async (req: Request, res: Response) => {
  const result = await eventServices.getAllEvents(req.query.search as string);
  return sendResponse(res, 200, {
    message: "Events retrieved successfully",
    data: result,
  });
};

const getSingleEvent = async (req: Request, res: Response) => {
  const result = await eventServices.getSingleEvent(req.params.id as string);
  return sendResponse(res, 200, {
    message: "Event retrieved successfully",
    data: result,
  });
};

const updateEvent = async (req: Request, res: Response) => {
  if (!req.user)  throw new AppError(401, "Unauthorized");
  const result = await eventServices.updateEvent(
    req.body,
    req.params.id as string,
    req.user.id,
  );
  return sendResponse(res, 200, {
    message: "Event updated successfully",
    data: result,
  });
};

const deleteEvent = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }
  const result = await eventServices.deleteEvent(
    req.params.id as string,
    req.user.id,
  );
  return sendResponse(res, 200, {
    message: "Event deleted successfully",
    data: result,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};