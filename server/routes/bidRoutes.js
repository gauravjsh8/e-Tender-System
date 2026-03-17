import express from "express";
import { submitBid, getBidsForTender } from "../controllers/bidController.js";
import { authUser, optionalAuth } from "../middlewares/authMiddleware.js";
import upload from "../middlewares/multer.js";

const bidRouter = express.Router();

bidRouter.post(
  "/:tenderId",
  authUser,
  upload.single("applicationDoc"),
  submitBid
);

bidRouter.get("/:tenderId", optionalAuth, getBidsForTender);

export default bidRouter;
