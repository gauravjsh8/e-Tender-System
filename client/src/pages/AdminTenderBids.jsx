import { useState, useEffect } from "react";
import axios from "axios";

export default function SuperadminTenderBids() {
  const [tenders, setTenders] = useState([]);
  const [selectedTender, setSelectedTender] = useState(null);
  const [bids, setBids] = useState([]);
  const [winningBid, setWinningBid] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [tenderFilter, setTenderFilter] = useState("");
  const token = localStorage.getItem("token");

  // Fetch all tenders
  useEffect(() => {
    const fetchTenders = async () => {
      try {
        const res = await axios.get("http://localhost:3000/api/tenders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTenders(res.data.tenders || []);
      } catch (err) {
        console.error("Failed to fetch tenders:", err);
      }
    };
    fetchTenders();
  }, [token]);

  // Fetch bids for a specific tender
  const fetchBids = async (tenderId) => {
    try {
      const res = await axios.get(
        `http://localhost:3000/api/bids/${tenderId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setBids(res.data.bids || []);
      setWinningBid(res.data.winningBid || null);
      setSelectedTender(tenders.find((t) => t._id === tenderId));
    } catch (err) {
      console.error("Failed to fetch bids:", err);
    }
  };

  // Disclose winner
  const discloseWinner = async (bidId) => {
    if (!window.confirm("Are you sure you want to disclose this winner?"))
      return;

    try {
      await axios.post(
        `http://localhost:3000/api/tenders/${selectedTender._id}/decide-winner`,
        { bidId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Winner disclosed successfully!");
      await fetchBids(selectedTender._id); // 🔁 refresh bids after disclosure
    } catch (err) {
      console.error("Failed to disclose winner:", err);
      alert(err.response?.data?.message || "Failed to disclose winner");
    }
  };

  // Filters
  const filteredTenders = tenders.filter(
    (t) =>
      (categoryFilter === "" || t.category === categoryFilter) &&
      (tenderFilter === "" ||
        t.title.toLowerCase().includes(tenderFilter.toLowerCase()))
  );

  const isDiscloseDateReached = (tender) => {
    if (!tender?.dateOfDiscloseWinner) return false;
    const now = new Date();
    const discloseDate = new Date(tender.dateOfDiscloseWinner);
    return now >= discloseDate;
  };

  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <h1 className="text-3xl font-bold mb-6">Tender Bids Management</h1>

      {/* 🔍 Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <select
          className="border rounded px-3 py-2"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {[...new Set(tenders.map((t) => t.category))].map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Search Tender..."
          className="border rounded px-3 py-2 flex-1"
          value={tenderFilter}
          onChange={(e) => setTenderFilter(e.target.value)}
        />
      </div>

      {/* Tender List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {filteredTenders.map((tender) => (
          <div
            key={tender._id}
            className={`p-4 bg-white rounded-lg shadow hover:shadow-md cursor-pointer ${
              selectedTender?._id === tender._id
                ? "border-2 border-blue-400"
                : ""
            }`}
            onClick={() => fetchBids(tender._id)}
          >
            <h2 className="font-semibold text-lg">{tender.title}</h2>
            <p className="text-gray-600">Category: {tender.category}</p>
            <p className="text-gray-500 text-sm mt-1">
              {new Date(tender.dateOfNotice).toLocaleDateString()} -{" "}
              {new Date(tender.dateOfClose).toLocaleDateString()}
            </p>
            <p className="text-gray-500 text-sm">
              Winner Disclosure:{" "}
              <span className="font-medium text-gray-800">
                {new Date(tender.dateOfDiscloseWinner).toLocaleDateString()}
              </span>
            </p>
          </div>
        ))}
      </div>

      {/*  Bids Table */}
      {selectedTender && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4">
            Bids for: {selectedTender.title}
          </h2>

          {bids.length === 0 ? (
            <p>No bids applied yet.</p>
          ) : (
            <table className="w-full text-left border">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 border">Company Name</th>
                  <th className="px-4 py-2 border">Bid Price</th>
                  <th className="px-4 py-2 border">Application Document</th>
                  <th className="px-4 py-2 border text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {bids.map((bid) => (
                  <tr
                    key={bid._id}
                    className={`hover:bg-gray-50 ${
                      winningBid && winningBid._id === bid._id
                        ? "bg-green-100"
                        : ""
                    }`}
                  >
                    <td className="px-4 py-2 border">
                      {bid.company?.companyName || bid.company?.name || "N/A"}
                    </td>
                    <td className="px-4 py-2 border">${bid.bidPrice}</td>
                    <td className="px-4 py-2 border">
                      <a
                        href={bid.applicationDoc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 underline"
                      >
                        View
                      </a>
                    </td>

                    <td className="px-4 py-2 border text-center">
                      {winningBid ? (
                        winningBid._id === bid._id ? (
                          <span className="text-green-700 font-semibold">
                            🏆 Winner
                          </span>
                        ) : (
                          <span className="text-gray-500 italic">Closed</span>
                        )
                      ) : isDiscloseDateReached(selectedTender) ? (
                        <button
                          onClick={() => discloseWinner(bid._id)}
                          className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition"
                        >
                          Disclose Winner
                        </button>
                      ) : (
                        <span className="text-gray-500 italic text-sm">
                          Available on{" "}
                          {new Date(
                            selectedTender.dateOfDiscloseWinner
                          ).toLocaleDateString()}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
