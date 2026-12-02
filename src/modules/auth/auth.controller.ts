import type { Request, RequestHandler, Response } from "express";
import { authService } from "./auth.service";
import { sendResponse } from "../../utils/sendResponse";

const signup: RequestHandler = async (req: Request, res: Response) => {
  const result = await authService.signUp(req.body);

  return sendResponse(res, 201, {
    message: "User registered successfully",
    data: result,
  });
};

const login: RequestHandler = async (req: Request, res: Response) => {
  const { email: userEmail, password: userPassword } = req.body ?? {};

  const result = await authService.login(userEmail, userPassword);

  return sendResponse(res, 200, {
    message: "Login successful",
    data: result,
  });
};


export const userController = {
  signup,
  login
};
