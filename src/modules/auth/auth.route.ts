import { Router } from "express";
import { userController } from "./auth.controller";


const router = Router();

router.post("/", userController.createUser);
router.post("/", userController.getAllUsers);
router.post("/:id", userController.getSingleUser);
router.post("/:id", userController.updateUser);
router.post("/:id", userController.deleteUser);


export const userRoute = router;