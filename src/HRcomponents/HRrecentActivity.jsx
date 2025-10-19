import { useNavigate } from "react-router-dom";
import { FaUserPlus, FaBullhorn, FaCheckCircle, FaClock } from "react-icons/fa";

export default function HRRecentActivity() {
  const navigate = useNavigate();

  const activities = [
    {
      id: 1,
      type: "leave",
      icon: <FaCheckCircle className="text-green-500 text-xl" />,
      message: "Approved leave request for Jane Smith (Oct 12 - Oct 14).",
      date: "2025-10-13 10:20 AM",
    },
    {
      id: 2,
      type: "clock",
      icon: <FaClock className="text-blue-500 text-xl" />,
      message: "John Doe clocked in at 09:02 AM.",
      date: "2025-10-13 09:05 AM",
    },
    {
      id: 3,
      type: "announcement",
      icon: <FaBullhorn className="text-pink-500 text-xl" />,
      message: "Posted new announcement: ‘Team Meeting Tomorrow’.",
      date: "2025-10-12 05:30 PM",
    },
    {
      id: 4,
      type: "employee",
      icon: <FaUserPlus className="text-indigo-500 text-xl" />,
      message: "Added new employee: Sarah Johnson.",
      date: "2025-10-12 03:40 PM",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8">
      {/* Header Section */}
      <div className="max-w-5xl mx-auto mb-6 flex items-center justify-between">
        <button
          onClick={() => navigate("/hr-dashboard")}
          className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
        >
          ← Back
        </button>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 text-center flex-1">
          Recent Activity
        </h1>
        <div className="w-16" /> {/* Spacer for centering */}
      </div>

      <p className="text-center text-gray-500 mb-8 italic">
        View-only: Most recent HR-related activities
      </p>

      {/* Activity Timeline */}
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
        <div className="space-y-5">
          {activities.map((activity, index) => (
            <div
              key={activity.id}
              className={`flex items-start gap-4 p-4 rounded-xl transition hover:bg-gray-50 ${
                index !== activities.length - 1 ? "border-b border-gray-100" : ""
              }`}
            >
              <div className="p-3 bg-gray-100 rounded-full">{activity.icon}</div>
              <div className="flex-1">
                <p className="text-gray-800 font-medium">{activity.message}</p>
                <p className="text-sm text-gray-500 mt-1">{activity.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
