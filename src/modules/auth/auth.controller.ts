import type { Request, RequestHandler, Response } from "express";
import { authService } from "./auth.server";
import { sendResponse } from "../../utils/sendResponse";

const signup : RequestHandler = async (req: Request, res: Response) => {
  try {
    const result = await authService.signUp(req.body);

    return sendResponse(res, 201, {
      success: true,
      message: "User registered successfully",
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
};

const login: RequestHandler = async (req: Request, res: Response) => {
  try {
    const { email : userEmail, password : userPassword } = req.body;

    const result = await authService.login(userEmail, userPassword);

    return sendResponse(res, 200, {
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    console.log(error);
    if (error?.message === "Invalid credentials!") {
      return sendResponse(res, 401, {
        success: false,
        message: "Failed to create user",
        error,
      });
    }
    return sendResponse(res, 400, {
      success: false,
      message: "Failed to create user",
      error,
    });
  }
};


export const userController = {
  signup,
  login
};
