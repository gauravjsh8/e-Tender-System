import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },

    //  Add this field for distributed user IDs
    userId: {
      type: String,
      unique: true,
    },

    role: {
      type: String,
      enum: ["citizen", "company", "citystaff", "admin", "superadmin"],
      default: "citizen",
    },

    company: {
      companyName: { type: String },
      registrationNumber: { type: String },
      address: { type: String },
      contactNumber: { type: String },
    },

    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    loginAttempts: { type: Number, default: 0 },
    isLocked: { type: Boolean, default: false },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
