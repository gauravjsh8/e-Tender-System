import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api/userApi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "citizen",
    company: {
      companyName: "",
      registrationNumber: "",
      address: "",
      contactNumber: "",
    },
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    // ✅ Nested company fields handling
    if (
      [
        "companyName",
        "registrationNumber",
        "address",
        "contactNumber",
      ].includes(name)
    ) {
      setForm((prev) => ({
        ...prev,
        company: { ...prev.company, [name]: value },
      }));
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await registerUser(form);

      if (res.data.success) {
        toast.success(
          `✅ Registration Successful! Distributed ID: ${res.data.distributedId}`,
          { position: "top-center", autoClose: 6000 }
        );
        setTimeout(() => navigate("/login"), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
      toast.error(err.response?.data?.message || "Registration failed", {
        position: "top-center",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-200">
      <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-md w-full">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">
          Create Account
        </h2>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <form onSubmit={handleRegister} className="space-y-4">
          <input
            name="name"
            placeholder="Full Name"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="email"
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
            value={form.password}
            onChange={handleChange}
            required
          />

          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition bg-white"
          >
            <option value="citizen">Citizen</option>
            <option value="company">Company</option>
            <option value="citystaff">City Staff</option>
          </select>

          {/* ✅ Show extra fields for Company registration */}
          {form.role === "company" && (
            <div className="space-y-3 mt-4">
              <input
                name="companyName"
                placeholder="Company Name"
                className="w-full px-4 py-3 rounded-lg border border-gray-300"
                value={form.company.companyName}
                onChange={handleChange}
                required
              />
              <input
                name="registrationNumber"
                placeholder="Registration Number"
                className="w-full px-4 py-3 rounded-lg border border-gray-300"
                value={form.company.registrationNumber}
                onChange={handleChange}
              />
              <input
                name="address"
                placeholder="Company Address"
                className="w-full px-4 py-3 rounded-lg border border-gray-300"
                value={form.company.address}
                onChange={handleChange}
              />
              <input
                name="contactNumber"
                placeholder="Contact Number"
                className="w-full px-4 py-3 rounded-lg border border-gray-300"
                value={form.company.contactNumber}
                onChange={handleChange}
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold rounded-lg shadow-md hover:shadow-lg transition"
          >
            Register
          </button>
        </form>

        <p className="mt-6 text-sm text-gray-500">
          Already have an account?{" "}
          <span
            className="text-blue-500 hover:underline cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Login here
          </span>
        </p>
      </div>

      <ToastContainer />
    </div>
  );
}
