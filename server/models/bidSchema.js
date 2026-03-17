// backend/models/bidModel.js
import mongoose from "mongoose";

const bidSchema = new mongoose.Schema(
  {
    tender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tender",
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bidPrice: { type: Number, required: true },
    applicationDoc: { type: String, required: true },
    referenceNumber: { type: String, unique: true, required: true },  
    reason: { type: String },
  },
  { timestamps: true }
);

const Bid = mongoose.model("Bid", bidSchema);
export default Bid;
