import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-blue-200 to-purple-300 p-8">
      <h1 className="text-5xl font-bold text-gray-800 mb-6 text-center">
        Welcome to e-Tender System
      </h1>
      <p className="text-lg text-gray-700 mb-8 text-center max-w-xl">
        Manage and view tenders efficiently. Stay updated with the latest
        opportunities and submit bids easily.
      </p>

      {/* Show buttons only if user is not logged in */}
      {!user && (
        <div className="flex gap-4">
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg shadow hover:bg-blue-600 transition cursor-pointer"
          >
            Login
          </button>
          <button
            onClick={() => navigate("/register")}
            className="px-6 py-3 bg-purple-500 text-white font-semibold rounded-lg shadow hover:bg-purple-600 transition cursor-pointer"
          >
            Register
          </button>
        </div>
      )}
    </div>
  );
}
