import { useState, useEffect } from "react";
import axios from "../axios/axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaBullhorn, FaEdit, FaTrash } from "react-icons/fa";

const HRAnnouncements = () => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState([]);
  const [formData, setFormData] = useState({ title: "", message: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // Fetch announcements
  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await axios.get("/announcements");
        const sorted = res.data.sort(
          (a, b) => new Date(b.date) - new Date(a.date)
        );
        setAnnouncements(sorted);
      } catch (err) {
        console.error("Error fetching announcements:", err);
      }
    };
    fetchAnnouncements();
  }, []);

  // Handle input
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit handler with confirmation
  const handleSubmit = async (e) => {
    e.preventDefault();

    const confirm = await Swal.fire({
      title: `Are you sure you want to post this announcement titled "${formData.title}"?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Post it",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    try {
      if (isEditing) {
        await axios.put(`/announcements/${editId}`, {
          ...formData,
          date: new Date().toISOString(),
        });
        Swal.fire("Updated!", "Announcement has been updated.", "success");
      } else {
        await axios.post("/announcements", {
          ...formData,
          date: new Date().toISOString(),
        });
        Swal.fire("Posted!", "Announcement has been posted.", "success");
      }

      setFormData({ title: "", message: "" });
      setIsEditing(false);
      setEditId(null);

      const res = await axios.get("/announcements");
      const sorted = res.data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setAnnouncements(sorted);
    } catch (err) {
      console.error("Error posting announcement:", err);
      Swal.fire("Error", "Failed to post announcement.", "error");
    }
  };

  // Edit announcement
  const handleEdit = (a) => {
    setFormData({ title: a.title, message: a.message });
    setIsEditing(true);
    setEditId(a.id);
  };

  // Delete announcement with confirmation
  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Are you sure you want to delete this announcement?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    try {
      await axios.delete(`/announcements/${id}`);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
      Swal.fire("Deleted!", "Announcement removed.", "success");
    } catch (err) {
      console.error("Error deleting:", err);
      Swal.fire("Error", "Failed to delete announcement.", "error");
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Back Button */}
      <button
        onClick={() => navigate("/hr-dashboard")}
        className="mb-6 flex items-center text-blue-600 hover:text-blue-800 font-medium"
      >
        <FaArrowLeft className="mr-2" /> Back to Dashboard
      </button>

      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <FaBullhorn className="text-4xl text-pink-600" />
        <h1 className="text-3xl font-bold text-gray-800">Manage Announcements</h1>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8 border border-gray-200 max-w-3xl mx-auto">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          {isEditing ? "Edit Announcement" : "Post New Announcement"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="title"
            placeholder="Enter Title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
            required
          />
          <textarea
            name="message"
            placeholder="Enter Message"
            value={formData.message}
            onChange={handleChange}
            rows="4"
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none"
            required
          />
          <button
            type="submit"
            className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700 transition"
          >
            {isEditing ? "Update Announcement" : "Post Announcement"}
          </button>
        </form>
      </div>

      {/* Announcements List */}
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">All Announcements</h2>

        {announcements.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No announcements yet.</p>
        ) : (
          <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Title</th>
                <th className="p-3 text-left">Message</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {announcements.map((a) => (
                <tr key={a.id} className="border-t hover:bg-gray-50">
                  <td className="p-3 font-medium text-gray-800">{a.title}</td>
                  <td className="p-3 text-gray-700">{a.message}</td>
                  <td className="p-3 text-gray-600">
                    {new Date(a.date).toLocaleDateString()}
                  </td>
                  <td className="p-3 text-center space-x-3">
                    <button
                      onClick={() => handleEdit(a)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(a.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default HRAnnouncements;