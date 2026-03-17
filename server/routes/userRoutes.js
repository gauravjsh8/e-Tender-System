import express from "express";
import {
  allUsers,
  createUser,
  deleteUser,
  forgotPassword,
  getAdmins,
  loginUser,
  logoutUser,
  resetPassword,
  userProfile,
  unlockUser,
} from "../controllers/userController.js";
import { authUser, isAdmin } from "../middlewares/authMiddleware.js";
import User from "../models/userModel.js";

export const userRouter = express.Router();

userRouter.post("/register", createUser);
userRouter.post("/login", loginUser);
userRouter.post("/logout", authUser, logoutUser);

userRouter.get("/user-profile", authUser, userProfile);

userRouter.get("/allusers", authUser, isAdmin("admin", "superadmin"), allUsers);
userRouter.get("/admins", authUser, isAdmin("admin", "superadmin"), getAdmins);

userRouter.post("/forgot-password", forgotPassword);
userRouter.post("/reset-password/:token", resetPassword);

userRouter.delete(
  "/delete-user/:id",
  authUser,
  isAdmin("superadmin"),
  deleteUser
);
userRouter.get(
  "/locked-users",
  authUser,
  isAdmin("superadmin"),
  async (req, res) => {
    try {
      const lockedUsers = await User.find({ isLocked: true });
      res.status(200).json({ success: true, lockedUsers });
    } catch (error) {
      console.error("Locked Users Error:", error);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

userRouter.put("/unlock/:id", authUser, isAdmin("superadmin"), unlockUser);
