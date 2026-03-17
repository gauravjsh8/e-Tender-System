import { useEffect, useState } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
export default function SuperAdminUnlockPage() {
  const [lockedUsers, setLockedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");
  let myRole = "";
  if (token) {
    try {
      myRole = jwtDecode(token).role;
    } catch (e) {
      console.error(e);
    }
  }

  const fetchLockedUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        "http://localhost:3000/api/users/locked-users",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setLockedUsers(res.data.lockedUsers || []);
    } catch (err) {
      console.error(err);
      setMessage("Failed to load locked users.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = async (userId) => {
    if (!window.confirm("Are you sure you want to unlock this user?")) return;

    try {
      const res = await axios.put(
        `http://localhost:3000/api/users/unlock/${userId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert(res.data.message);
      fetchLockedUsers(); // refresh list
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Unlock failed.");
    }
  };

  useEffect(() => {
    fetchLockedUsers();
  }, []);

  if (myRole !== "superadmin") {
    return (
      <div className="flex justify-center items-center min-h-screen text-red-600 text-xl font-semibold">
        Access Denied: Only Superadmin can view this page.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
        🔐 Locked Accounts Management
      </h1>

      {loading ? (
        <p className="text-center text-gray-500">Loading...</p>
      ) : lockedUsers.length === 0 ? (
        <p className="text-center text-green-600 font-medium">
          All accounts are active. 🎉
        </p>
      ) : (
        <div className="max-w-4xl mx-auto bg-white shadow-md rounded-lg p-6">
          <table className="min-w-full border border-gray-300">
            <thead>
              <tr className="bg-gray-200">
                <th className="py-2 px-4 text-left border">Name</th>
                <th className="py-2 px-4 text-left border">Email</th>
                <th className="py-2 px-4 text-left border">Role</th>
                <th className="py-2 px-4 text-center border">Attempts</th>
                <th className="py-2 px-4 text-center border">Action</th>
              </tr>
            </thead>
            <tbody>
              {lockedUsers.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50">
                  <td className="py-2 px-4 border">{user.name}</td>
                  <td className="py-2 px-4 border">{user.email}</td>
                  <td className="py-2 px-4 border capitalize">{user.role}</td>
                  <td className="py-2 px-4 text-center border">
                    {user.loginAttempts}
                  </td>
                  <td className="py-2 px-4 text-center border">
                    <button
                      onClick={() => handleUnlock(user._id)}
                      className="bg-blue-500 hover:bg-blue-600 text-white py-1 px-3 rounded-md text-sm transition"
                    >
                      Unlock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {message && (
        <p className="text-center text-red-500 font-medium mt-4">{message}</p>
      )}
    </div>
  );
}
