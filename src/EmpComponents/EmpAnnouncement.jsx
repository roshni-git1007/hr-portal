import { useEffect, useState } from "react";
import axios from "../axios/axios";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const EmpAnnouncements = () => {
	const [announcements, setAnnouncements] = useState([]);
	const [loading, setLoading] = useState(true);
	const navigate = useNavigate();
	const user = useSelector((state) => state.auth.user);

useEffect(() => {
  const fetchAndMarkAnnouncements = async () => {
    try {
      setLoading(true);

      const res = await axios.get("/announcements");
      const data = res.data || [];
      setAnnouncements(data);

      const user = JSON.parse(localStorage.getItem("user"));
      if (!user?.id) {
        setLoading(false);
        return;
      }

      // 🔹 Find announcements the user hasn’t read yet
      const unread = data.filter(a => !a.readBy?.includes(user.id));

      // 🔹 Mark them as read in the backend
      for (const a of unread) {
        await axios.patch(`/announcements/${a.id}`, {
          readBy: [...(a.readBy || []), user.id],
        });
      }

      setLoading(false);
    } catch (err) {
      console.error("Error fetching announcements:", err);
      setLoading(false);
    }
  };

  fetchAndMarkAnnouncements();
}, []);

const sortedAnnouncements = [...announcements].sort(
  (a, b) => new Date(b.date) - new Date(a.date)
);

	if (loading)
		return (
			<p className='text-center text-gray-500'>Loading announcements...</p>
		);

return (
 <div className='p-6'>
    <div className='flex items-center justify-between mb-6 relative'>
      <button
        onClick={() => navigate("/employee-dashboard")}
        className='absolute left-0 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow'
      >
        ← Back
      </button>

      {/* Centered Title */}
      <h2 className='text-2xl font-semibold mx-auto text-center'>
        Company Announcements
      </h2>
    </div>
    {loading ? (
      <p>Loading announcements...</p>
    ) : announcements.length === 0 ? (
      <p>No announcements available.</p>
    ) : (
      <div className='space-y-4'>
        {sortedAnnouncements.map((a) => (
          <div
            key={a.id}
            className='border rounded-lg p-4 shadow-sm hover:shadow-md transition'
          >
            <h3 className='text-lg font-bold'>{a.title}</h3>
            <p className='text-gray-700'>{a.message}</p>
            <p className='text-sm text-gray-500 mt-1'>
              {new Date(a.date).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    )}
  </div>
);

};

export default EmpAnnouncements;
