import express from "express";
import dotenv from "dotenv";
import { connectToDb } from "./config/db.js";
import { userRouter } from "./routes/userRoutes.js";
import cookieParser from "cookie-parser";
import tenderRouter from "./routes/tenderRoutes.js";
import bidRouter from "./routes/bidRoutes.js";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cookieParser());
app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

app.get("/", (req, res) => {
  res.send("Hello from Job-Platform");
});

const PORT = 3000;

app.use("/api/users", userRouter);
app.use("/api/tenders", tenderRouter);
app.use("/api/bids", bidRouter);

connectToDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
  });
});
