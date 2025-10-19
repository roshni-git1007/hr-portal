import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaCalendarAlt } from "react-icons/fa";

const EmpAttendance = () => {
  const navigate = useNavigate();
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const monthName = today.toLocaleString("default", { month: "long" });
  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  // Dummy absent days
  const absentDays = [4, 12, 19];

  // Prepare calendar structure
  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= totalDays; i++) days.push(i);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Back Button */}
      <button
        onClick={() => navigate("/employee-dashboard")}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 font-medium"
      >
        <FaArrowLeft /> Back
      </button>

      {/* Card Container */}
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-md border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <FaCalendarAlt className="text-green-600 text-3xl" />
          <h2 className="text-2xl font-semibold text-gray-800">
            Attendance Summary
          </h2>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          {monthName} {year} — <span className="italic text-gray-400">(View only)</span>
        </p>

        {/* Calendar */}
        <div className="grid grid-cols-7 text-center text-sm mb-6">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="font-semibold text-gray-700">
              {day}
            </div>
          ))}

          {days.map((day, idx) => {
            if (!day) return <div key={idx}></div>;

            const date = new Date(year, month, day);
            const isWeekend = date.getDay() === 0 || date.getDay() === 6;
            const isAbsent = absentDays.includes(day);

            let bgColor = "bg-green-100";
            let textColor = "text-green-700";

            if (isAbsent) {
              bgColor = "bg-red-100";
              textColor = "text-red-700";
            } else if (isWeekend) {
              bgColor = "bg-gray-100";
              textColor = "text-gray-500";
            }

            return (
              <div
                key={day}
                className={`m-1 p-2 rounded-lg ${bgColor} ${textColor} font-medium`}
              >
                {day}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-sm justify-center">
          <div className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 bg-green-400 rounded-full"></span>
            <span>Present</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 bg-red-400 rounded-full"></span>
            <span>Absent</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 bg-gray-300 rounded-full"></span>
            <span>Weekend / Holiday</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmpAttendance;