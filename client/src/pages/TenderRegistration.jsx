import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { registerTender } from "../api/TenderApi";

export default function RegisterTender() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    estimatedPrice: "",
    dateOfNotice: "",
    dateOfClose: "",
    dateOfDiscloseWinner: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const token = localStorage.getItem("token");
      if (!window.confirm("Are you sure you want to register this tender?"))
        return;
      await registerTender(form, token);

      setSuccess("Tender created successfully!");
      setForm({
        title: "",
        description: "",
        category: "",
        estimatedPrice: "",
        dateOfNotice: "",
        dateOfClose: "",
        dateOfDiscloseWinner: "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Tender creation failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Register Tender</h2>
        {error && <p className="text-red-500 mb-2">{error}</p>}
        {success && <p className="text-green-500 mb-2">{success}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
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
            placeholder="Date of Notice"
            value={form.dateOfNotice}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
          <input
            name="dateOfClose"
            type="date"
            placeholder="Date of Closure"
            value={form.dateOfClose}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
          <input
            name="dateOfDiscloseWinner"
            type="date"
            placeholder="Date of Winner Disclose"
            value={form.dateOfDiscloseWinner}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}
