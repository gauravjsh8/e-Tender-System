// backend/models/tenderModel.js
import mongoose from "mongoose";

const tenderSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: [
        "Computer System",
        "Building",
        "Electric Equipment",
        "Communication",
        "Road Repairing",
        "Water Facility",
      ],
      required: true,
    },
    estimatedPrice: { type: Number, required: true },
    dateOfNotice: { type: Date, required: true },
    dateOfClose: { type: Date, required: true },
    dateOfDiscloseWinner: { type: Date, required: true },
    termOfConstruction: {
      from: { type: Date },
      to: { type: Date },
    },
    status: {
      type: String,
      enum: ["Draft", "Open", "Closed", "Awarded"],
      default: "Draft",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    winningBid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bid",
      default: null,
    },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

const Tender = mongoose.model("Tender", tenderSchema);
export default Tender;
