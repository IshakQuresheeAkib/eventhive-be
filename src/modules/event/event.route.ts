import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

router.post("/", authMiddleware.verifyToken, eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);
router.patch("/:id", authMiddleware.verifyToken, eventController.updateEvent);
router.delete("/:id", authMiddleware.verifyToken, eventController.deleteEvent);

export const eventRoute = router;