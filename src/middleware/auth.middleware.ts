import type { RequestHandler } from "express";
import { sendResponse } from "../utils/sendResponse";
import { jwtHelper } from "../utils/jwtHelper";
import type { JwtPayload } from "jsonwebtoken";

const verifyToken: RequestHandler = async (req, res, next) => { 
  console.log("headers", req.headers);
  const token = req.headers.authorization;
  console.log("token", token);
  if (!token) {
    return sendResponse(res, 401, {
      success: false,
      message: "Unauthorized",
    });
  }
  const decoded = jwtHelper.verifyToken(token as string);
  if (!decoded || (decoded as JwtPayload).role !== "organizer") {
    return sendResponse(res, 401, {
      success: false,
      message: "Unauthorized",
    });
  }
  req.user = decoded as JwtPayload;
  next();
};

export const authMiddleware = {
  verifyToken,
};