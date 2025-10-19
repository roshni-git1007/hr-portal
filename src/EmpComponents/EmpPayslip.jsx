import React from "react";
import { useNavigate } from "react-router-dom";
import { FaMoneyCheckAlt } from "react-icons/fa";

export default function EmpPayslips() {
  const navigate = useNavigate();

  // Get current date
  const today = new Date();
  const currentMonth = today.getMonth(); // 0-indexed
  const currentYear = today.getFullYear();

  // Month names
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Previous two months logic
  const previousMonths = [
    { month: months[(currentMonth + 11) % 12], year: currentMonth === 0 ? currentYear - 1 : currentYear },
    { month: months[(currentMonth + 10) % 12], year: currentMonth <= 1 ? currentYear - 1 : currentYear }
  ];

  // Dummy payslip data
  const payslips = previousMonths.map((m, i) => ({
    id: i + 1,
    month: m.month,
    year: m.year,
    amount: `$${4500 + i * 150}`,
    status: "Paid"
  }));

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-8">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-6 flex items-center justify-between">
        <button
          onClick={() => navigate("/employee-dashboard")}
          className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
        >
          ← Back
        </button>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 text-center flex-1">
          Payslips / Salary Info
        </h1>
        <div className="w-16" /> {/* Spacer for centering */}
      </div>

      <p className="text-center text-gray-500 mb-10 italic">
        View-only: Last two months’ payslips
      </p>

      {/* Payslip cards */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {payslips.map((p) => (
          <div
            key={p.id}
            className="bg-white/80 backdrop-blur-md border border-gray-200 shadow-lg hover:shadow-xl transition rounded-2xl p-6 flex flex-col items-center text-center transform hover:-translate-y-1"
          >
            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-4 rounded-full mb-4">
              <FaMoneyCheckAlt className="text-3xl" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-1">
              {p.month} {p.year}
            </h2>
            <p className="text-gray-600 mb-2">Amount: {p.amount}</p>
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
              {p.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}