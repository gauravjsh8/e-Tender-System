import express from "express";
import {
  createTender,
  updateTender,
  deleteTender,
  getTenders,
  getTenderById,
  decideWinner,
} from "../controllers/tenderController.js";
import { authUser, isAdmin } from "../middlewares/authMiddleware.js";

const tenderRouter = express.Router();

tenderRouter.post(
  "/",
  authUser,
  isAdmin("citystaff", "superadmin"),
  createTender
);

tenderRouter.get("/", getTenders);

tenderRouter.get("/:id", getTenderById);

tenderRouter.put(
  "/:id",
  authUser,
  isAdmin("citystaff", "superadmin"),
  updateTender
);

tenderRouter.delete(
  "/:id",
  authUser,
  isAdmin("citystaff", "superadmin"),
  deleteTender
);

tenderRouter.post("/:tenderId/decide-winner", authUser, decideWinner);

export default tenderRouter;
