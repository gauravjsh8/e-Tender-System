import Bid from "../models/bidSchema.js";
import Tender from "../models/tenderModel.js";

export const createTender = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      estimatedPrice,
      dateOfNotice,
      dateOfClose,
      dateOfDiscloseWinner,
      termOfConstruction,
    } = req.body;
    const createdBy = req.user.userId;

    const tender = await Tender.create({
      title,
      description,
      category,
      estimatedPrice,
      dateOfNotice: new Date(dateOfNotice),
      dateOfClose: new Date(dateOfClose),
      dateOfDiscloseWinner: new Date(dateOfDiscloseWinner),
      termOfConstruction,
      createdBy,
      status: "Open",
      publishedAt: new Date(),
    });

    res.status(201).json({ success: true, tender });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateTender = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const userId = req.user.userId;

    const tender = await Tender.findById(id);
    if (!tender) return res.status(404).json({ message: "Tender not found" });

    if (
      tender.createdBy.toString() !== userId &&
      req.user.role !== "admin" &&
      req.user.role !== "superadmin"
    ) {
      return res
        .status(403)
        .json({ message: "Not allowed to update this tender" });
    }

    Object.assign(tender, updates);
    await tender.save();
    res.status(200).json({ success: true, tender });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteTender = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const tender = await Tender.findById(id);
    if (!tender) return res.status(404).json({ message: "Tender not found" });

    const isCreator =
      tender.createdBy && tender.createdBy.toString() === userId;

    if (!isCreator && !["citystaff", "superadmin"].includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "Not allowed to delete this tender" });
    }

    await Tender.findByIdAndDelete(id);

    res.status(200).json({ success: true, message: "Tender deleted" });
  } catch (err) {
    console.error("Delete Tender Error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const getTenders = async (req, res) => {
  try {
    const {
      q,
      category,
      status,
      page = 1,
      limit = 10,
      sortBy = "dateOfNotice",
    } = req.query;
    const filter = {};

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ];
    }
    if (category) filter.category = category;
    if (status) filter.status = status;

    const skip = (page - 1) * limit;
    const total = await Tender.countDocuments(filter);
    const tenders = await Tender.find(filter)
      .sort({ [sortBy]: -1 })
      .skip(Number(skip))
      .limit(Number(limit))
      .populate("createdBy", "name email");

    res
      .status(200)
      .json({ tenders, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// export const getTenderById = async (req, res) => {
//   try {
//     const tender = await Tender.findById(req.params.id)
//       .populate({
//         path: "winningBid",
//         populate: { path: "company", select: "companyName name" },
//       })
//       .populate("createdBy", "name email");
//     console.log("Winning Bid Populated:", tender.winningBid);

//     if (!tender) {
//       return res
//         .status(404)
//         .json({ success: false, message: "Tender not found" });
//     }

//     res.status(200).json({ success: true, tender });
//   } catch (err) {
//     console.error("Get Tender By ID Error:", err);
//     res.status(500).json({ success: false, message: "Server error" });
//   }
// };
export const getTenderById = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Fetch tender and populate winningBid safely
    const tender = await Tender.findById(id)
      .populate({
        path: "winningBid",
        populate: {
          path: "company",
          select:
            "_id name email role company companyName registrationNumber address contactNumber",
        },
      })
      .lean();

    // ✅ Check if tender exists
    if (!tender) {
      return res.status(404).json({
        success: false,
        message: "Tender not found",
      });
    }

    // ✅ Prevent null reference if winner not chosen yet
    const winningBid = tender?.winningBid || null;

    console.log("Winning Bid Populated:", winningBid?._id || null);

    return res.status(200).json({
      success: true,
      tender,
      winningBid,
    });
  } catch (error) {
    console.error("Get Tender By ID Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tender",
    });
  }
};

export const decideWinner = async (req, res) => {
  try {
    const { tenderId } = req.params;
    const { bidId, reason } = req.body;

    // Find the tender
    const tender = await Tender.findById(tenderId);
    if (!tender) return res.status(404).json({ message: "Tender not found" });

    // Check permissions
    if (
      tender.createdBy.toString() !== req.user.userId &&
      !["admin", "superadmin", "citystaff"].includes(req.user.role)
    ) {
      return res.status(403).json({ message: "Not allowed to decide winner" });
    }

    // Find the bid and populate the company
    const bid = await Bid.findById(bidId).populate("company");
    if (!bid) return res.status(404).json({ message: "Bid not found" });

    // Update the tender
    tender.winningBid = bid._id;
    tender.status = "Awarded";
    await tender.save();

    if (reason) {
      bid.reason = reason;
      await bid.save();
    }

    const updatedTender = await Tender.findById(tenderId)
      .populate({
        path: "winningBid",
        populate: { path: "company", select: "companyName name" },
      })
      .populate("createdBy", "name email");

    res.status(200).json({
      success: true,
      message: "Winner decided",
      tender: updatedTender,
      winningBid: updatedTender.winningBid,
    });
  } catch (err) {
    console.error("Decide Winner Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
