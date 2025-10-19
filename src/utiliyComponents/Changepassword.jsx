import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "../axios/axios";

const ChangePassword = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  const storedUser = JSON.parse(localStorage.getItem("user"));
  const role = storedUser.role

  // 🧩 1. Basic validation
  if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
    Swal.fire("Error", "All fields are required.", "error");
    return;
  }

  if (form.newPassword !== form.confirmPassword) {
    Swal.fire("Error", "New passwords do not match.", "error");
    return;
  }

  try {
    // 🧩 2. Get current user data from JSON Server
    const { data } = await axios.get(`/${role}/${storedUser.id}`);
    console.log(data);

    if (!data) {
      Swal.fire("Error", "User not found in server.", "error");
      return;
    }

    if (form.currentPassword !== data.password) {
      Swal.fire("Error", "Current password is incorrect.", "error");
      return;
    }

    // 🧩 3. Update password in JSON Server only
    await axios.patch(`/${role}/${storedUser.id}`, {
      password: form.newPassword,
    });

    Swal.fire("Success", "Password changed successfully!", "success").then(() =>
      navigate(-1)
    );
  } catch (error) {
    console.error("Password update failed:", error);
    Swal.fire(
      "Error",
      error.response?.data?.message ||
        "Unable to connect to the server. Please try again.",
      "error"
    );
  }
};

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-6">
      {/* Back Button */}
      <div className="w-full max-w-md mb-4">
        <button
          onClick={() => navigate("/hr-dashboard")}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200"
        >
          ← Back
        </button>
      </div>

      {/* Change Password Card */}
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md border border-gray-200">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
          Change Password
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-gray-700 mb-2 text-sm font-medium">
              Current Password
            </label>
            <input
              type="password"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm font-medium">
              New Password
            </label>
            <input
              type="password"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2 text-sm font-medium">
              Confirm New Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg shadow-md text-sm font-medium transition-all duration-200"
          >
            Change Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
