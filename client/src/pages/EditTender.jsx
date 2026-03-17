import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { registerTender } from "../api/TenderApi";
import axios from "axios";

export default function EditTender() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    estimatedPrice: "",
    dateOfNotice: "",
    dateOfClose: "",
    dateOfDiscloseWinner: "",
    termOfConstruction: "",
    status: "Open",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTender = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/tenders/${id}`);
        const data = res.data.tender;
        setForm({
          title: data.title || "",
          description: data.description || "",
          category: data.category || "",
          estimatedPrice: data.estimatedPrice || "",
          dateOfNotice: data.dateOfNotice?.split("T")[0] || "",
          dateOfClose: data.dateOfClose?.split("T")[0] || "",
          dateOfDiscloseWinner: data.dateOfDiscloseWinner
            ? data.dateOfDiscloseWinner.split("T")[0]
            : "",
          termOfConstruction: data.termOfConstruction || "",
          status: data.status || "Open",
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch tender");
      } finally {
        setLoading(false);
      }
    };
    fetchTender();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (!window.confirm("Are you sure you want to update this tender?"))
        return;

      await axios.put(`http://localhost:3000/api/tenders/${id}`, form, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setSuccess("Tender updated successfully!");
      navigate("/view-tenders");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update tender");
    }
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (error) return <p className="text-red-500 text-center mt-10">{error}</p>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Edit Tender</h2>
        {error && <p className="text-red-500 mb-2">{error}</p>}
        {success && <p className="text-green-500 mb-2">{success}</p>}

        <form onSubmit={handleUpdate} className="space-y-4">
          <input
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            required
          >
            <option value="">Select Category</option>
            <option value="Computer System">Computer System</option>
            <option value="Building">Building</option>
            <option value="Electric Equipment">Electric Equipment</option>
            <option value="Communication">Communication</option>
            <option value="Road Repairing">Road Repairing</option>
            <option value="Water Facility">Water Facility</option>
          </select>
          <input
            name="estimatedPrice"
            type="number"
            placeholder="Estimated Price"
            value={form.estimatedPrice}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
          <input
            name="dateOfNotice"
            type="date"
            value={form.dateOfNotice}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
          <input
            name="dateOfClose"
            type="date"
            value={form.dateOfClose}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
          <input
            name="dateOfDiscloseWinner"
            type="date"
            value={form.dateOfDiscloseWinner}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
          <input
            name="termOfConstruction"
            type="text"
            placeholder="Term of Construction"
            value={form.termOfConstruction}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
            <option value="Awarded">Awarded</option>
          </select>

          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
          >
            Update Tender
          </button>
        </form>
      </div>
    </div>
  );
}
