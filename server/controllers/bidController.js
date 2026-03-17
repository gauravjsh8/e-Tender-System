import Bid from "../models/bidSchema.js";
import Tender from "../models/tenderModel.js";
import User from "../models/userModel.js";
import { streamUpload } from "../utils/cloudinaryUpload.js";

export const submitBid = async (req, res) => {
  try {
    const { tenderId } = req.params;
    const { bidPrice } = req.body;
    const companyId = req.user.userId;

    const tender = await Tender.findById(tenderId);
    if (!tender) return res.status(404).json({ message: "Tender not found" });

    const company = await User.findById(companyId);
    if (!company)
      return res.status(404).json({ message: "Company user not found" });

    if (company.role !== "company")
      return res.status(403).json({ message: "Only company accounts can bid" });

    //  Check if already applied
    const existingBid = await Bid.findOne({
      tender: tenderId,
      company: companyId,
    });
    if (existingBid) {
      return res.status(400).json({
        message: "You have already submitted a bid for this tender",
      });
    }

    //  Check open/close dates
    const now = new Date();
    if (now < tender.dateOfNotice)
      return res.status(400).json({ message: "Tender not yet open" });
    if (now > tender.dateOfClose)
      return res.status(400).json({ message: "Tender already closed" });

    if (!req.file) {
      return res
        .status(400)
        .json({ message: "Application document is required" });
    }

    //  Upload to Cloudinary
    const uploadResult = await streamUpload(req.file.buffer, "tenders", "auto");
    const appDocPath = uploadResult.secure_url;

    //  Generate unique reference number
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, ""); // e.g., 20251012
    const bidCount = await Bid.countDocuments(); // total bids so far
    const refNum = `BID-${datePart}-${(bidCount + 1)
      .toString()
      .padStart(4, "0")}`;

    //  Create new bid
    const bid = await Bid.create({
      tender: tenderId,
      company: companyId,
      bidPrice: Number(bidPrice),
      applicationDoc: appDocPath,
      referenceNumber: refNum,
    });

    res
      .status(201)
      .json({ success: true, message: "Bid submitted successfully", bid });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const getBidsForTender = async (req, res) => {
  try {
    const { tenderId } = req.params;

    //  Fetch bids for this tender and include full company info
    const bids = await Bid.find({ tender: tenderId })
      .populate("company", "_id name email role company")
      .lean();

    //  Flatten nested company fields for frontend
    const formattedBids = bids.map((b) => ({
      ...b,
      company: {
        _id: b.company?._id,
        name: b.company?.name,
        email: b.company?.email,
        companyName: b.company?.company?.companyName,
        registrationNumber: b.company?.company?.registrationNumber,
        address: b.company?.company?.address,
        contactNumber: b.company?.company?.contactNumber,
      },
    }));

    //  Find tender and populate winner
    const tender = await Tender.findById(tenderId)
      .populate({
        path: "winningBid",
        populate: {
          path: "company",
          select:
            "_id name email role company companyName registrationNumber address contactNumber",
        },
      })
      .lean();

    const winningBid = tender?.winningBid || null;

    console.log("Winning Bid Populated:", winningBid?._id || null);

    // Respond once — important: return after sending
    return res.status(200).json({
      success: true,
      bids: formattedBids,
      winningBid,
    });
  } catch (error) {
    console.error("Error fetching bids:", error);
    // ✅ Ensure only one response
    return res.status(500).json({
      success: false,
      message: "Failed to fetch bids for this tender",
    });
  }
};
