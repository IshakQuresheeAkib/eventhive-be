import type { Request, RequestHandler, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { eventServices } from "./event.service";

const createEvent : RequestHandler = async (req, res) => { 
  try {
    if (!req.user) {
      return sendResponse(res, 401, {
        success: false,
        message: "Unauthorized",
      });
    }
    if (req.user.role !== "organizer") {
      return sendResponse(res, 403, {
        success: false,
        message: "Only organizers can create events",
      });
    }
    const result = await eventServices.createEvent(req.body, req.user.id);
    return sendResponse(res, 201, {
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message === "Email already registered"
    ) {
      return sendResponse(res, 409, {
        success: false,
        error,
      });
    }
    return sendResponse(res, 400, {
      success: false,
      error,
    });
  }
}

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventServices.getAllEvents(req.query.search as string);
    return sendResponse(res, 200, {
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: unknown) {
    return sendResponse(res, 400, {
      success: false,
      error,
    });
  }
}

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventServices.getSingleEvent(
      req.params.id as string,
    );
    return sendResponse(res, 200, {
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: unknown) {
    return sendResponse(res, 404, {
      success: false,
      error,
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventServices.updateEvent(req.body, req.params.id as string);
    return sendResponse(res, 201, {
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error?.message === "Email already registered"
    ) {
      return sendResponse(res, 409, {
        success: false,
        error,
      });
    }
    return sendResponse(res, 400, {
      success: false,
      error,
    });
  }
};


const deleteEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventServices.deleteEvent(
      req.params.id as string,
      req.user.id,
    );
    return sendResponse(res, 200, {
      success: true,
      message: "Event deleted successfully",
      data: result,
    });
  } catch (error: unknown) {
    return sendResponse(res, 400, {
      success: false,
      error,
    });
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};