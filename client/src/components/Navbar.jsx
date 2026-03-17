import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between relative">
        <div>
          <Link to="/" className="text-2xl font-bold text-blue-600">
            e-Tender
          </Link>
        </div>

        {user && (
          <div className="absolute left-1/2 transform -translate-x-1/2">
            <span className="text-gray-700 font-semibold">
              Welcome <span className="text-red-500">{user.name}</span>
            </span>
          </div>
        )}

        <div className="flex space-x-4 items-center">
          <Link to="/" className="text-gray-700 hover:text-blue-600 transition">
            Home
          </Link>
          <Link
            to="/view-tenders"
            className="text-gray-700 hover:text-blue-600 transition"
          >
            Tenders
          </Link>

          {user ? (
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition cursor-pointer"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="text-gray-700 hover:text-blue-600 transition"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
