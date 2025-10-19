import { motion } from "framer-motion";
import {FaUsers,
	FaClipboardCheck,
	FaBullhorn,
	FaClock,
	FaHistory,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "../axios/axios";
import { useEffect, useState } from "react";
import { useNotifications } from "../utiliyComponents/NotificationContext";

const HRDashboard = () => {
	const navigate = useNavigate();
	const [pendingCount, setPendingCount] = useState(0);
	const [clockins, setClockins] = useState([]);
	const { counts } = useNotifications();

	// useEffect(() => {
	// 	const fetchData = async () => {
	// 		try {
	// 			// 🔹 1. Fetch pending leaves (your existing logic)
	// 			const leaveRes = await axios.get("/leaves?status=Pending");
	// 			setPendingCount(leaveRes.data.length);

	// 			// 🔹 2. Mark unseen clock-ins as viewed by HR
	// 			const unseen = clockins.filter((e) => !e.viewedByHR);
	// 			if (unseen.length > 0) {
	// 				await Promise.all(
	// 					unseen.map((entry) =>
	// 						axios.patch(`/clockins/${entry.id}`, { viewedByHR: true })
	// 					)
	// 				);
	// 			}
	// 		} catch (err) {
	// 			console.error("Error fetching HR data:", err);
	// 		}
	// 	};
	// 	const fetchClockins = async () => {
	// 		try {
	// 			const res = await axios.get("/clockins");
	// 			setClockins(res.data || []);
	// 		} catch (err) {
	// 			console.error("Error fetching clockins:", err);
	// 		}
	// 	};
	// 	fetchClockins();

	// 	if (clockins.length > 0) fetchData();
	// }, [clockins]);

useEffect(() => {
  const fetchAll = async () => {
    try {
      // fetch pending leaves
      const leaveRes = await axios.get("/leaves?status=Pending");
      setPendingCount(leaveRes.data.length);

      // fetch clockins (do NOT mark them viewed here)
      const clockRes = await axios.get("/clockins");
      setClockins(clockRes.data || []);
    } catch (err) {
      console.error("Error fetching HR dashboard data:", err);
    }
  };
  fetchAll();
}, []);
	
	// Dummy data (replace with actual data later)
	const announcements = [
		{ id: 1, message: "Company Townhall scheduled for Oct 12 🎤" },
		{ id: 2, message: "Submit Q4 Reports by Oct 15 📄" },
	];

	const clockSummary = {
		clockedIn: 22,
		absent: 3,
		late: 1,
	};

	const activities = [
		{ id: 1, text: "Jane Smith added to HR Team", time: "2 hours ago" },
		{ id: 2, text: "John Doe updated profile info", time: "Yesterday" },
		{ id: 3, text: "Sarah Johnson clocked in late", time: "Today, 9:10 AM" },
	];

	const handleProfileMenu = async () => {
		await Swal.fire({
			title: "User Menu",
			html: `
        <button id="profile-btn" class="swal2-confirm swal2-styled" style="background:#2563eb;width:100%;margin-bottom:10px;">View Profile</button>
        <button id="change-pass-btn" class="swal2-confirm swal2-styled" style="background:#16a34a;width:100%;margin-bottom:10px;">🔒 Change Password</button>
        <button id="logout-btn" class="swal2-cancel swal2-styled" style="background:#dc2626;width:100%;">🚪 Logout</button>
      `,
			showConfirmButton: false,
			didOpen: () => {
				document.getElementById("profile-btn").addEventListener("click", () => {
					Swal.close();
					navigate("/hr/profile");
				});
				document
					.getElementById("change-pass-btn")
					.addEventListener("click", () => {
						Swal.close();
						navigate("/change-password");
					});
				document.getElementById("logout-btn").addEventListener("click", () => {
					Swal.close();
					localStorage.removeItem("user");
					navigate("/login");
				});
			},
		});
	};

	return (
		<div className='min-h-screen bg-gradient-to-br from-blue-50 to-blue-100'>
			{/* Dashboard Content */}
			<div className='max-w-7xl mx-auto py-10 px-6 space-y-10'>
				{/* Row 1: Main HR Widgets */}
				<div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
					<DashboardCard
						title='Manage Employees'
						icon={<FaUsers className='text-blue-500 text-5xl' />}
						description='View, edit, or add employees to the system.'
						onClick={() => navigate("/manage-employees")}
					/>
					<DashboardCard
						title='Leave Approvals'
						icon={
							<div className='relative'>
								<FaClipboardCheck className='text-green-500 text-5xl' />
								{pendingCount > 0 && (
									<span className='absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full'>
										{pendingCount}
									</span>
								)}
							</div>
						}
						description={
							pendingCount > 0
								? `${pendingCount} pending leave request${
										pendingCount > 1 ? "s" : ""
								  } to review.`
								: "No pending leave requests right now."
						}
						onClick={() => navigate("/manage-leaves")}
					/>
				</div>

				{/* Row 2: Data Overview Widgets */}
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
					<InfoCard
						title='Announcements'
						icon={<FaBullhorn className='text-blue-500 text-4xl' />}
						content={
							<ul className='text-gray-700 list-disc list-inside'>
								{announcements.map((a) => (
									<li key={a.id}>{a.message}</li>
								))}
							</ul>
						}
						onClick={() => navigate("/manage-announcements")}
					/>

					<InfoCard
						title={
							<div className='relative inline-flex items-center'>
								Clock In / Clock Out Summary
								{counts.clockins > 0 && (
									<span className='absolute -top-1 -right-3 bg-red-500 text-white text-xs font-semibold rounded-full px-2 py-0.5 animate-pulse'>
										{counts.clockins}
									</span>
								)}
							</div>
						}
						icon={<FaClock className='text-green-500 text-4xl' />}
						content={
							<div className='text-gray-700 space-y-2'>
								<p>✅ Clocked In: {clockSummary.clockedIn}</p>
								<p>❌ Absent: {clockSummary.absent}</p>
								<p>⏰ Late: {clockSummary.late}</p>
							</div>
						}
						onClick={() => navigate("/clockins")}
					/>

					<InfoCard
						title='Recent Activity'
						icon={<FaHistory className='text-yellow-500 text-4xl' />}
						content={
							<ul className='text-gray-700 list-disc list-inside'>
								{activities.map((act) => (
									<li key={act.id}>
										{act.text}{" "}
										<span className='text-sm text-gray-500'>({act.time})</span>
									</li>
								))}
							</ul>
						}
						onClick={() => navigate("/recent-activity")}
					/>
				</div>
			</div>
		</div>
	);
};

// ---------- Reusable Components ----------

const DashboardCard = ({ title, icon, description, onClick }) => (
	<motion.div
		whileHover={{ scale: 1.03 }}
		className='bg-white rounded-2xl shadow-lg p-8 cursor-pointer hover:shadow-xl transition-all'
		onClick={onClick}>
		<div className='flex items-center space-x-4 mb-6'>
			{icon}
			<h2 className='text-2xl font-semibold text-gray-800'>{title}</h2>
		</div>
		<p className='text-gray-600'>{description}</p>
		<p className='mt-4 text-blue-600 text-sm font-medium hover:underline'>
			Go to {title} →
		</p>
	</motion.div>
);

const InfoCard = ({ title, icon, content, onClick }) => (
	<motion.div
		whileHover={{ scale: 1.03 }}
		className='bg-white rounded-2xl shadow-lg p-6 cursor-pointer hover:shadow-xl transition-all'
		onClick={onClick}>
		<div className='flex items-center space-x-4 mb-4'>
			{icon}
			<h2 className='text-xl font-semibold text-gray-800'>{title}</h2>
		</div>
		<div>{content}</div>
		<p className='mt-4 text-blue-600 text-sm font-medium hover:underline'>
			View Details →
		</p>
	</motion.div>
);

export default HRDashboard;
