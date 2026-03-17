import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { fetchTenderById } from "../api/TenderApi";
import { submitBid, getBidsForTender } from "../api/BidApi";

export default function TenderDetail() {
  const { id } = useParams();
  const [tender, setTender] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showBidForm, setShowBidForm] = useState(false);
  const [bidPrice, setBidPrice] = useState("");
  const [bidFile, setBidFile] = useState(null);
  const [bidError, setBidError] = useState("");
  const [success, setSuccess] = useState("");
  const [bids, setBids] = useState([]);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [myBid, setMyBid] = useState(null);
  const [winner, setWinner] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null); //  for popup modal

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  useEffect(() => {
    const getTender = async () => {
      try {
        const res = await fetchTenderById(id);
        setTender(res.data.tender);

        const bidsRes = await getBidsForTender(id, token || "");
        const allBids = bidsRes.data.bids || [];
        setBids(allBids);
        setWinner(bidsRes.data.winningBid || null);

        if (user?.role === "company") {
          const userBid = allBids.find(
            (b) =>
              b.company?._id === user._id ||
              b.company === user._id ||
              !b.company
          );
          if (userBid) {
            setAlreadyApplied(true);
            setMyBid(userBid);
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch tender");
      } finally {
        setLoading(false);
      }
    };
    getTender();
  }, [id, user, token]);

  const formatDate = (dateStr) =>
    dateStr ? new Date(dateStr).toLocaleDateString() : "-";

  const getStatus = (t) => {
    const now = new Date();
    if (now < new Date(t.dateOfNotice)) return "Not Open Yet";
    if (now > new Date(t.dateOfClose)) return "Closed";
    return "Open";
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    if (!bidFile) {
      setBidError("Please upload an application document");
      return;
    }

    const formData = new FormData();
    formData.append("bidPrice", bidPrice);
    formData.append("applicationDoc", bidFile);

    try {
      await submitBid(id, formData, token);
      setSuccess("Bid submitted successfully!");
      setBidError("");
      setBidPrice("");
      setBidFile(null);
      setAlreadyApplied(true);

      const bidsRes = await getBidsForTender(id, token || "");
      setBids(bidsRes.data.bids);
      setWinner(bidsRes.data.winningBid || null);
    } catch (err) {
      setBidError(err.response?.data?.message || "Failed to submit bid");
      setSuccess("");
    }
  };

  if (loading)
    return <p className="text-center mt-10 text-gray-700">Loading tender...</p>;
  if (error) return <p className="text-red-500 text-center mt-10">{error}</p>;
  if (!tender) return <p className="text-center mt-10">Tender not found</p>;

  const status = getStatus(tender);
  const now = new Date();
  const discloseDate = new Date(tender.dateOfDiscloseWinner);
  const canSeeFullDetails = now >= discloseDate;

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex justify-center">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl p-8 space-y-6 relative">
        {/* HEADER */}
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-gray-800">{tender.title}</h2>
          <span
            className={`text-sm font-semibold px-3 py-1 rounded ${
              status === "Open"
                ? "bg-green-100 text-green-800"
                : status === "Not Open Yet"
                ? "bg-yellow-100 text-yellow-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {status}
          </span>
        </div>

        <p className="text-gray-700 text-lg">{tender.description}</p>

        {/* DETAILS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-lg shadow-inner">
          <div>
            <h3 className="font-semibold text-gray-600 mb-1">Category</h3>
            <p className="text-gray-800">{tender.category}</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-600 mb-1">
              Estimated Price
            </h3>
            <p className="text-gray-800">
              {canSeeFullDetails
                ? `$${tender.estimatedPrice}`
                : "Confidential until winner disclosure"}
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-600 mb-1">Opening Date</h3>
            <p className="text-gray-800">{formatDate(tender.dateOfNotice)}</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-600 mb-1">Closing Date</h3>
            <p className="text-gray-800">{formatDate(tender.dateOfClose)}</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-600 mb-1">
              Winner Disclosure Date
            </h3>
            <p
              className={`text-gray-800 ${
                now >= discloseDate ? "text-green-600 font-medium" : ""
              }`}
            >
              {formatDate(tender.dateOfDiscloseWinner)}
            </p>
          </div>
        </div>

        {/* MY BID */}
        {alreadyApplied && myBid && (
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-blue-700 mb-2">
              Your Submitted Bid
            </h3>
            <p>
              <span className="font-medium">Bid Price:</span> $
              {myBid.bidPrice || "Confidential"}
            </p>
            <p>
              <span className="font-medium">Reference No:</span>{" "}
              {myBid.referenceNumber}
            </p>
            {myBid.applicationDoc && (
              <a
                href={myBid.applicationDoc}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 underline text-sm"
              >
                View Application Document
              </a>
            )}
          </div>
        )}

        {/* COMPANIES THAT APPLIED */}
        {bids.length > 0 && (
          <div className="mt-8">
            <h3 className="font-semibold text-gray-700 mb-3 text-lg">
              Companies Who Applied ({bids.length})
            </h3>
            <ul className="space-y-2">
              {bids.map((b) => (
                <li
                  key={b._id}
                  onClick={() => setSelectedCompany(b.company)} // 👈 Clickable
                  className={`p-3 rounded cursor-pointer transition hover:bg-gray-200 flex justify-between items-center ${
                    winner && winner._id === b._id
                      ? "bg-green-100 border border-green-400"
                      : "bg-gray-100"
                  }`}
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {b.company?.companyName || b.company?.name || "Company"}
                      {winner && winner._id === b._id && (
                        <span className="ml-2 text-green-700 font-semibold">
                          (Winner)
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-gray-500">
                      Ref No: {b.referenceNumber}
                    </p>

                    {canSeeFullDetails && b.bidPrice && (
                      <>
                        <p>Bid Price: ${b.bidPrice}</p>
                        <a
                          href={b.applicationDoc}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 underline text-sm"
                        >
                          View Document
                        </a>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* APPLY FOR BID */}
        {user?.role === "company" &&
          status === "Open" &&
          !alreadyApplied &&
          !showBidForm && (
            <button
              onClick={() => setShowBidForm(true)}
              className="mt-6 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
            >
              Apply for Bid
            </button>
          )}

        {/* BID FORM */}
        {showBidForm && (
          <div className="bg-gray-50 p-4 rounded-lg shadow-sm mt-4">
            {bidError && <p className="text-red-500 mb-2">{bidError}</p>}
            {success && <p className="text-green-500 mb-2">{success}</p>}
            <form onSubmit={handleBidSubmit} className="space-y-3">
              <input
                type="number"
                placeholder="Bid Amount"
                value={bidPrice}
                onChange={(e) => setBidPrice(e.target.value)}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                type="file"
                onChange={(e) => setBidFile(e.target.files[0])}
                className="w-full border px-3 py-2 rounded"
                accept=".pdf,.doc,.docx"
                required
              />
              <button
                type="submit"
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
              >
                Submit Bid
              </button>
            </form>
          </div>
        )}

        {/* ✅ COMPANY DETAILS MODAL */}
        {selectedCompany && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-lg relative">
              <button
                onClick={() => setSelectedCompany(null)}
                className="absolute top-2 right-3 text-gray-600 hover:text-gray-900"
              >
                ✕
              </button>

              <h3 className="text-xl font-semibold mb-3 text-gray-800">
                Company Details
              </h3>
              <p>
                <span className="font-medium">Name:</span>{" "}
                {selectedCompany.name || selectedCompany.companyName}
              </p>
              <p>
                <span className="font-medium">Email:</span>{" "}
                {selectedCompany.email || "N/A"}
              </p>
              <p>
                <span className="font-medium">Registration No:</span>{" "}
                {selectedCompany.registrationNumber || "Not provided"}
              </p>
              <p>
                <span className="font-medium">Contact:</span>{" "}
                {selectedCompany.contactNumber || "N/A"}
              </p>
              <p>
                <span className="font-medium">Address:</span>{" "}
                {selectedCompany.address || "N/A"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
