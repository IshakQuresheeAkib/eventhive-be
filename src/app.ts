import express from "express";
import { errorMiddleware } from "./middleware/error.middleware";
import { userRoute } from "./modules/auth/auth.route";

const app = express();

app.use(express.json());

app.use("/api/v1/auth", userRoute);

app.use(errorMiddleware);

export default app;