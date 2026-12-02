import express from "express";
import cors from "cors";
import config from "./config/env";
import { errorMiddleware } from "./middleware/error.middleware";
import { userRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";

const app = express();

const parsedOrigins = config.cors_origin
  ?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins =
  !parsedOrigins || parsedOrigins.length === 0
    ? "http://localhost:5000"
    : parsedOrigins.length === 1
      ? parsedOrigins[0]
      : parsedOrigins;

app.use(express.json());
app.use(cors({ origin: allowedOrigins }));


app.use("/api/v1/auth", userRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);


app.get("/", (req, res) => {
  res.send({ message: "Hello World!" });
});

app.use(errorMiddleware);

export default app;