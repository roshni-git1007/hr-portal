import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../axios/axios";
import Swal from "sweetalert2";

const EmpLeaves = () => {
  const storedUser = JSON.parse(localStorage.getItem("user"));
  const user = storedUser || {};

  const navigate = useNavigate();
  const [leaves, setLeaves] = useState([]);
  const [formData, setFormData] = useState({
    leaveType: "Paid Leave",
    startDate: "",
    endDate: "",
    reason: "",
  });
  const [loading, setLoading] = useState(true);

  // Fetch logged-in employee's leaves
useEffect(() => {
  const fetchLeaves = async () => {
    try {
      const res = await axios.get(`/leaves?employeeId=${user.id}`);
      const sorted = res.data.sort(
        (a, b) => new Date(b.startDate) - new Date(a.startDate)
      );
      setLeaves(sorted);
    } catch (err) {
      console.error("Error fetching leaves:", err);
    } finally {
      setLoading(false);
    }
  };
  if (user?.id) fetchLeaves();
  else setLoading(false); // ✅ stops "Loading..." if user undefined
}, [user?.id]);

  // Handle form change
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Submit new leave request
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate || !formData.reason) {
      Swal.fire("Error", "Please fill all fields!", "error");
      return;
    }

    try {
      const newLeave = {
        ...formData,
        employeeId: user.id,
        employeeName: user.name,
        status: "Pending",
        createdAt: new Date().toISOString(),
      };
      const res = await axios.post("/leaves", newLeave);

      Swal.fire({
        icon: "success",
        title: "Leave Request Submitted",
        text: "Your leave request has been sent to HR.",
        timer: 2000,
        showConfirmButton: false,
      });

      setLeaves((prev) => [res.data, ...prev]);
      setFormData({
        leaveType: "Paid Leave",
        startDate: "",
        endDate: "",
        reason: "",
      });
    } catch (err) {
      console.error("Error submitting leave:", err);
      Swal.fire("Error", "Failed to submit leave request", "error");
    }
  };

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      {/* Back Button */}
      <button
        onClick={() => navigate("/employee-dashboard")}
        className="mb-6 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 transition"
      >
        ← Back
      </button>

      <div className="max-w-4xl mx-auto bg-white shadow-md rounded-xl p-8">
        <h1 className="text-2xl font-semibold mb-6 text-gray-800">
          🗓️ Leave Requests
        </h1>

        {/* Leave Request Form */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"
        >
          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Leave Type
            </label>
            <select
              name="leaveType"
              value={formData.leaveType}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
            >
              <option>Paid Leave</option>
              <option>Sick Leave</option>
              <option>Casual Leave</option>
              <option>Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">
              Start Date
            </label>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">End Date</label>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm text-gray-600 mb-1">Reason</label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              className="w-full border rounded-lg px-3 py-2"
              rows="3"
              placeholder="Enter reason for leave"
            />
          </div>

          <div className="md:col-span-2 flex justify-center mt-3">
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Submit Leave Request
            </button>
          </div>
        </form>

        {/* Leave Requests Table */}
        <h2 className="text-lg font-semibold mb-3 text-gray-700">
          Your Leave History
        </h2>
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : leaves.length === 0 ? (
          <p className="text-gray-500">No leave requests found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border rounded-lg">
              <thead className="bg-gray-200">
                <tr>
                  <th className="py-2 px-3 text-left">Type</th>
                  <th className="py-2 px-3 text-left">Start Date</th>
                  <th className="py-2 px-3 text-left">End Date</th>
                  <th className="py-2 px-3 text-left">Reason</th>
                  <th className="py-2 px-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr
                    key={leave.id}
                    className="border-t hover:bg-gray-50 transition"
                  >
                    <td className="py-2 px-3">{leave.leaveType}</td>
                    <td className="py-2 px-3">{leave.startDate}</td>
                    <td className="py-2 px-3">{leave.endDate}</td>
                    <td className="py-2 px-3">{leave.reason}</td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-3 py-1 rounded-full text-white text-sm ${
                          leave.status === "Approved"
                            ? "bg-green-500"
                            : leave.status === "Rejected"
                            ? "bg-red-500"
                            : "bg-yellow-500"
                        }`}
                      >
                        {leave.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmpLeaves;