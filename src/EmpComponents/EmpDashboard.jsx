import { useNavigate } from "react-router-dom";
import {
	FaClock,
	FaPlane,
	FaCalendarAlt,
	FaFileInvoice,
	FaBullhorn,
} from "react-icons/fa";
import axios from "../axios/axios";
import { useEffect, useState } from "react";
import { useNotifications } from "../utiliyComponents/NotificationContext";

export default function EmployeeDashboard() {
	const navigate = useNavigate();
	const [newAnnouncementsCount, setNewAnnouncementsCount] = useState(0);
	const { counts } = useNotifications();
	console.log(counts);

	useEffect(() => {
		const fetchUnreadAnnouncements = async () => {
			try {
				// 1️⃣ Fetch all announcements
				const res = await axios.get("/announcements");

				// 2️⃣ Get current logged-in employee
				const user = JSON.parse(localStorage.getItem("user"));
				if (!user?.id) return;

				// 3️⃣ Filter unread announcements (not in readBy)
				const unread = res.data.filter((a) => !a.readBy?.includes(user.id));

				// 4️⃣ Update badge count
				setNewAnnouncementsCount(unread.length);

				console.log("Unread announcements:", unread.length);
			} catch (err) {
				console.error("Error fetching announcements:", err);
			}
		};
		fetchUnreadAnnouncements();
	}, []);

	return (
		<div className='min-h-screen bg-gray-50'>
			{/* ✅ Main content area */}
			<div className='max-w-6xl mx-auto p-6'>
				<h1 className='text-2xl font-bold text-gray-800 mb-6'>Welcome 👋</h1>

				{/* ✅ Widgets Grid */}
				<div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
					{/* 1️⃣ Clock In / Clock Out (Full width) */}
					<div className='col-span-1 md:col-span-2 bg-white rounded-xl shadow-md p-6 border border-gray-200 flex flex-col items-center justify-center text-center hover:shadow-lg transition'>
						<FaClock className='text-4xl text-indigo-600 mb-3' />
						<h2 className='text-xl font-semibold text-gray-800 mb-2'>
							Clock In / Clock Out
						</h2>
						<p className='text-gray-500 text-sm mb-4'>
							Start and end your workday with a single tap.
						</p>
						<button
							onClick={() => navigate("/ClockinClockOut")}
							className='px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition'>
							Open
						</button>
					</div>

					{/* 2️⃣ Leave Requests */}
					<WidgetCard
						icon={<FaPlane className='text-indigo-600 text-3xl' />}
						title='Leave Requests'
						description='Apply for leave and check approval status.'
						btnText='Manage Leaves'
						onClick={() => navigate("/leaves")}
					/>
					{/* 5️⃣ Announcements / Notices */}
					<WidgetCard
						icon={
							<div className='relative'>
								<FaBullhorn className='text-pink-600 text-3xl' />
								{newAnnouncementsCount > 0 && (
									<span className='absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full'>
										{newAnnouncementsCount}
									</span>
								)}
							</div>
						}
						title='Announcements'
						description='Stay updated with company news and notices.'
						btnText='View All'
						onClick={() => navigate("/announcement")}
					/>
					{/* 3️⃣ Attendance / Working Days */}
					<WidgetCard
						icon={<FaCalendarAlt className='text-green-600 text-3xl' />}
						title='Attendance Summary'
						description='View your working days and attendance history.'
						btnText='View Details'
						onClick={() => navigate("/attendance")}
					/>

					{/* 4️⃣ Payslips / Salary Info */}
					<WidgetCard
						icon={<FaFileInvoice className='text-yellow-600 text-3xl' />}
						title='Payslips / Salary Info'
						description='View and download your monthly payslips.'
						btnText='View Payslips'
						onClick={() => navigate("/payslip")}
					/>

				</div>
			</div>
		</div>
	);
}

function WidgetCard({ icon, title, description, btnText, onClick }) {
	return (
		<div className='bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition flex flex-col justify-between'>
			<div>
				<div className='flex items-center gap-3 mb-3'>
					{icon}
					<h2 className='text-lg font-semibold text-gray-800'>{title}</h2>
				</div>
				<p className='text-gray-500 text-sm'>{description}</p>
			</div>
			{btnText && (
				<button
					onClick={onClick}
					className='mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition text-sm'>
					{btnText}
				</button>
			)}
		</div>
	);
}
