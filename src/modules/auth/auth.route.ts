import { Router } from "express";
import { userController } from "./auth.controller";


const router = Router();

router.post("/signup", userController.signup);
router.post("/login", userController.login);


export const userRoute = router;