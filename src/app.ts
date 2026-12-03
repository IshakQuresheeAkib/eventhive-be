import express from "express";
import cors from "cors";
import config from "./config/env";
import { errorMiddleware } from "./middleware/error.middleware";
import { userRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";

const app = express();

// ponytail: passes string[] to cors directly, so CORS_ORIGIN="*" is matched literally; unwrap "*" if wildcard needed
const allowedOrigins = config.cors_origin?.split(",").map((o) => o.trim()).filter(Boolean);

app.use(express.json());
app.use(cors({ origin: allowedOrigins?.length ? allowedOrigins : "http://localhost:5000" }));


app.use("/api/v1/auth", userRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);


app.get("/", (req, res) => {
  res.send({ message: "Hello World!" });
});

app.use(errorMiddleware);

export default app;