import express from "express";
import cors from "cors"
import { errorMiddleware } from "./middleware/error.middleware";
import { userRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";

const app = express();

app.use(express.json());
app.use(cors({ origin: "http://localhost:5000" }));


app.use("/api/v1/auth", userRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

// app.use(errorMiddleware);

app.get("/", (req, res) => {
  res.send({ message: "Hello World!" });
});

export default app;