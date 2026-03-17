import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Edit2, Trash2 } from "lucide-react";
import { jwtDecode } from "jwt-decode";

export default function TenderList() {
  const [tenders, setTenders] = useState([]);
  const [search, setSearch] = useState("");
  const [filteredTenders, setFilteredTenders] = useState([]);
  const [role, setRole] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setRole(decoded.role);
      } catch (err) {
        console.error("Failed to decode token", err);
      }
    }
  }, []);

  const fetchTenders = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/tenders");
      setTenders(res.data.tenders || []);
      setFilteredTenders(res.data.tenders || []);
    } catch (err) {
      console.error("Error fetching tenders:", err);
    }
  };

  useEffect(() => {
    fetchTenders();
  }, []);

  useEffect(() => {
    const filtered = tenders.filter(
      (tender) =>
        tender.title.toLowerCase().includes(search.toLowerCase()) ||
        tender.category.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredTenders(filtered);
  }, [search, tenders]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this tender?")) return;

    try {
      await axios.delete(`http://localhost:3000/api/tenders/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setTenders(tenders.filter((t) => t._id !== id));
    } catch (err) {
      console.error("Failed to delete tender:", err);
      alert(err.response?.data?.message || "Failed to delete tender");
    }
  };

  const getStatus = (tender) => {
    const now = new Date();
    const openDate = new Date(tender.dateOfNotice);
    const closeDate = new Date(tender.dateOfClose);

    if (now < openDate) return "Opening Soon";
    if (now >= openDate && now <= closeDate) return "Open";
    return "Closed";
  };

  const hasTenderStarted = (tender) => {
    const now = new Date();
    const startDate = new Date(tender.dateOfNotice);
    return now >= startDate;
  };

  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <h1 className="text-3xl font-bold mb-6">Tenders</h1>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search tenders by title or category..."
          className="w-full md:w-1/2 px-4 py-3 rounded-lg border border-gray-300 outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredTenders.length === 0 ? (
        <p>No tenders found.</p>
      ) : (
        <ul className="space-y-4">
          {filteredTenders.map((tender) => {
            const status = getStatus(tender);

            return (
              <li
                key={tender._id}
                className="p-4 bg-white rounded-lg shadow hover:shadow-md transition flex justify-between items-center cursor-pointer"
                onClick={() => navigate(`/tenders/${tender._id}`)}
              >
                <div>
                  <h2 className="text-xl font-semibold">{tender.title}</h2>
                  <p className="text-gray-600">Category: {tender.category}</p>
                  <p className="text-gray-600">
                    Open: {new Date(tender.dateOfNotice).toLocaleDateString()} -{" "}
                    {new Date(tender.dateOfClose).toLocaleDateString()}
                  </p>

                  {/*  Status Badge */}
                  <span
                    className={`px-2 py-1 font-semibold rounded ${
                      status === "Open"
                        ? "bg-green-100 text-green-800"
                        : status === "Closed"
                        ? "bg-red-100 text-red-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {status}
                  </span>
                </div>

                {(role === "superadmin" || role === "citystaff") &&
                  !hasTenderStarted(tender) && (
                    <div
                      className="flex space-x-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Edit2
                        size={24}
                        className="text-blue-500 hover:text-blue-600 cursor-pointer"
                        onClick={() => navigate(`/tenders/edit/${tender._id}`)}
                      />
                      <Trash2
                        size={24}
                        className="text-red-500 hover:text-red-600 cursor-pointer"
                        onClick={() => handleDelete(tender._id)}
                      />
                    </div>
                  )}

                {(role === "superadmin" || role === "citystaff") &&
                  hasTenderStarted(tender) && (
                    <span className="text-gray-500 italic text-sm">
                      Editing locked (bidding started)
                    </span>
                  )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
