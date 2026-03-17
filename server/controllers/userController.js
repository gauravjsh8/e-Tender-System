import jwt from "jsonwebtoken";
import bcrypt, { hash } from "bcryptjs";
import User from "../models/userModel.js";

import crypto from "crypto";

export const createUser = async (req, res) => {
  const { name, email, password, role, company } = req.body;

  try {
    //  Check if email is already registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    //  Validate role
    const validRoles = ["citizen", "company", "citystaff"];
    const userRole =
      role && validRoles.includes(role.trim().toLowerCase())
        ? role.trim().toLowerCase()
        : "citizen";

    //  If company, ensure unique company name
    if (userRole === "company") {
      if (!company?.companyName) {
        return res.status(400).json({
          success: false,
          message: "Company name is required for company registration.",
        });
      }

      const companyExists = await User.findOne({
        "company.companyName": company.companyName,
      });

      if (companyExists) {
        return res.status(400).json({
          success: false,
          message: `Company '${company.companyName}' is already registered.`,
        });
      }
    }

    //  Auto-generate distributed userId
    let userId;
    if (userRole === "citystaff") {
      const count = await User.countDocuments({ role: "citystaff" });
      userId = `STAFF-${(count + 1).toString().padStart(4, "0")}`;
    } else if (userRole === "company") {
      const count = await User.countDocuments({ role: "company" });
      userId = `COMP-${(count + 1).toString().padStart(4, "0")}`;
    } else {
      const count = await User.countDocuments({ role: "citizen" });
      userId = `USER-${(count + 1).toString().padStart(4, "0")}`;
    }

    //  Create new user
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: userRole,
      userId,
      company, // save company details if available
    });

    const userResponse = newUser.toObject();
    delete userResponse.password;

    return res.status(201).json({
      success: true,
      message: "User registered successfully.",
      distributedId: userId,
      newUser: userResponse,
    });
  } catch (error) {
    console.error("Registration Error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email/User ID and password are required.",
      });
    }

    // Detect whether login is by email or userId
    const isEmail = email.includes("@");
    const query = isEmail ? { email } : { userId: email };

    const user = await User.findOne(query).select(
      "+password +loginAttempts +isLocked"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email/User ID or password.",
      });
    }

    // If account is locked
    if (user.isLocked) {
      return res.status(403).json({
        success: false,
        message:
          "Your account is locked due to too many failed login attempts. Please contact the administrator.",
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      if (user.loginAttempts >= 5) user.isLocked = true;
      await user.save();

      return res.status(401).json({
        success: false,
        message: user.isLocked
          ? "Account locked after 5 failed attempts. Contact admin."
          : `Invalid password. Attempt ${user.loginAttempts}/5.`,
      });
    }

    // Reset attempts
    user.loginAttempts = 0;
    user.isLocked = false;
    await user.save();

    // ✅ JWT payload (without distributedId for superadmin)
    const tokenPayload = {
      userId: user._id,
      role: user.role,
    };

    if (user.role !== "superadmin") {
      tokenPayload.distributedId = user.userId;
    }

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    const safeUser = user.toObject();
    delete safeUser.password;

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: safeUser,
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};

export const logoutUser = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: false,
    sameSite: "none",
    secure: true,
  });

  return res.status(200).json({
    success: true,
    message: "User logged out successfully.",
  });
};

export const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const userToDelete = await User.findById(userId);

    if (!userToDelete) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    if (userToDelete.role === "superadmin") {
      return res.status(401).json({
        success: false,
        message: "Access denied.You can't delete Superadmins",
      });
    }
    await User.findOneAndDelete(userToDelete);
    res
      .status(200)
      .json({ success: true, message: "User deleted successfully." });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

export const userProfile = async (req, res) => {
  const userId = req.user.userId;
  const user = await User.findById(userId);
  res.json(user);
};

export const allUsers = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { page = 1, limit = 10 } = req.query;

    const users = await User.find()
      .limit(Number(limit))
      .skip((page - 1) * limit);

    const total = await User.countDocuments(users);
    res.status(200).json({
      users: users,
      limit: Number(limit),
      page: Number(page),
      total: total,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: "Server error" });
  }
};

export const getAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: "admin" });
    res.status(200).json({ admin: admins });
  } catch (error) {
    console.log(error);
    res.status(500).json({ msg: "Server error" });
  }
};
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const message = `
      <h3>Password Reset Request</h3>
      <p>Click the link below to reset your password:</p>
      <a href="${resetUrl}">${resetUrl}</a>
      <p>This link expires in 1 hour.</p>
    `;

    await sendMail(user.email, "Password Reset", message);

    res.status(200).json({ message: "Reset link sent to your email." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Token is invalid or expired" });
    }

    user.password = await bcrypt.hash(password, 8);
    (user.resetPasswordToken = undefined),
      (user.resetPasswordExpires = undefined);
    await user.save();
    res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

export const unlockUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    user.isLocked = false;
    user.loginAttempts = 0;
    await user.save();

    res.status(200).json({
      success: true,
      message: "User account unlocked successfully.",
    });
  } catch (error) {
    console.error("Unlock Error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};
