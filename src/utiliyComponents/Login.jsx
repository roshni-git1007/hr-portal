import { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setUser } from "../axios/authSlice"
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function Login() {
  const [role, setRole] = useState("employee"); // 'hr' or 'employee'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        role === "hr" ? "http://localhost:5000/hr" : "http://localhost:5000/employees";

      // query by email to avoid fetching whole collection
      const res = await axios.get(`${endpoint}?email=${encodeURIComponent(email)}`);
      const users = res.data;

      if (!users || users.length === 0) {
        setError(role === "hr" ? "HR email not found." : "Employee email not found.");
        setLoading(false);
        return;
      }

      const user = users[0];
      if (user.password !== password) {
        setError("Incorrect password. Please try again.");
        setLoading(false);
        return;
      }

      // success: include role in stored user
      const storedUser = { ...user, role: role === "hr" ? "hr" : "employees" };

      dispatch(setUser(storedUser));
      localStorage.setItem("user", JSON.stringify(storedUser));

      navigate(role === "hr" ? "/hr-dashboard" : "/employee-dashboard");
    } catch (err) {
      console.error(err);
      setError("Server error. Make sure json-server is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white p-8 rounded-2xl shadow"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">Login</h1>

        {/* Role */}
        <div className="flex justify-center gap-6 mb-5">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="role"
              value="hr"
              checked={role === "hr"}
              onChange={() => setRole("hr")}
            />
            <span className="text-sm">HR</span>
          </label>

          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="role"
              value="employee"
              checked={role === "employee"}
              onChange={() => setRole("employee")}
            />
            <span className="text-sm">Employee</span>
          </label>
        </div>

        {/* Email */}
        <div className="mb-4">
          <label className="block text-gray-700 text-sm mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@company.com"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            required
          />
        </div>

        {/* Password + toggle */}
        <div className="mb-4 relative">
          <label className="block text-gray-700 text-sm mb-1">Password</label>
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="w-full px-4 py-2 pr-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-9 text-gray-500"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </button>
        </div>

        {/* Error (persistent until corrected) */}
        {error && (
          <div className="mb-4 text-sm bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
