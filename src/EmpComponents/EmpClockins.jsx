import { useEffect, useState } from "react";
import axios from "../axios/axios";
import Swal from "sweetalert2";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaClock } from "react-icons/fa";

const ClockInClockOut = () => {
	const reduxUser = useSelector((state) => state.auth.user);
	const [user, setUser] = useState(reduxUser || null);
	const [todayStatus, setTodayStatus] = useState(null);
	const navigate = useNavigate();

	const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

	useEffect(() => {
		if (!user?.id) return;
		const fetchTodayStatus = async () => {
			try {
				const res = await axios.get(
					`/clockins?employeeId=${user.id}&date=${today}`
				);
				if (res.data.length > 0) {
					setTodayStatus(res.data[0]);
				} else {
					setTodayStatus(null);
				}
			} catch (err) {
				console.error("Error fetching today's status:", err);
			}
		};

		fetchTodayStatus();
	}, [user, today]);

	// ✅ Clock In
	const handleClockIn = async () => {
		const now = new Date();
		const todayDate = new Date().toISOString().split("T")[0];
		const clockInISO = now.toISOString();

		const workStart = new Date();
		workStart.setHours(9, 0, 0, 0);
		const isLate = now > workStart;

		try {
			if (todayStatus?.status === "Clocked In") {
				Swal.fire({
					icon: "info",
					title: "Already Clocked In!",
					text: "You’ve already clocked in for today.",
				});
				return;
			}

			if (todayStatus?.status === "Clocked Out") {
				Swal.fire({
					icon: "info",
					title: "Clock Out Complete",
					text: "You’ve already completed today’s attendance.",
				});
				return;
			}

			// ✅ Create or update today's clock-in record
			if (todayStatus) {
				await axios.patch(`/clockins/${todayStatus.id}`, {
					clockInTime: clockInISO,
					status: "Clocked In",
					isLate,
					viewedByHR: false,
				});
			} else {
				await axios.post(`/clockins`, {
					employeeId: user.id,
					name: user.name,
					date: todayDate,
					clockInTime: clockInISO,
					clockOutTime: "",
					status: "Clocked In",
					isLate,
					viewedByHR: false,
				});
			}

			// 🔁 Refetch today's updated data
			const res = await axios.get(
				`/clockins?employeeId=${user.id}&date=${todayDate}`
			);
			setTodayStatus(res.data[0] || null);

			Swal.fire({
				icon: "success",
				title: "Clocked In!",
				text: `Welcome ${user.name}`,
				timer: 2000,
				showConfirmButton: false,
			}).then(() => navigate("/employee-dashboard"));
		} catch (err) {
			console.error("Clock In error:", err);
		}
	};

	// ✅ CLOCK OUT FUNCTION
	const handleClockOut = async () => {
		const confirm = await Swal.fire({
			title: "Are you sure you want to clock out?",
			icon: "question",
			showCancelButton: true,
			confirmButtonText: "Yes, clock out",
			cancelButtonText: "No",
		});

		if (!confirm.isConfirmed) return;

		const now = new Date();
		const clockOutISO = now.toISOString();
		const todayDate = new Date().toISOString().split("T")[0];

		try {
			if (
				!todayStatus ||
				todayStatus.status === "Present" ||
				!todayStatus.clockInTime
			) {
				Swal.fire({
					icon: "warning",
					title: "Clock In First",
					text: "You need to clock in before clocking out.",
				});
				return;
			}

			if (todayStatus.status === "Clocked Out") {
				Swal.fire({
					icon: "info",
					title: "Already Clocked Out!",
					text: "You’ve already clocked out for today.",
				});
				return;
			}

			await axios.patch(`/clockins/${todayStatus.id}`, {
				clockOutTime: clockOutISO,
				status: "Clocked Out",
				viewedByHR: false,
			});

			// 🔁 Refetch updated data
			const res = await axios.get(
				`/clockins?employeeId=${user.id}&date=${todayDate}`
			);
			setTodayStatus(res.data[0] || null);

			Swal.fire({
				icon: "success",
				title: "Clocked Out!",
				text: `Goodbye ${user.name}`,
				timer: 2000,
				showConfirmButton: false,
			}).then(() => navigate("/employee-dashboard"));
		} catch (err) {
			console.error("Clock Out error:", err);
		}
	};

	if (!user || !user.id) {
		return <div className='text-center mt-10 text-gray-500'>Loading...</div>;
	}
	return (
		<>
			<div className='min-h-[calc(100vh-64px)] bg-gray-50 flex flex-col items-center justify-start p-8'>
				<div className='w-full max-w-3xl mb-6'>
					<button
						onClick={() => navigate("/employee-dashboard")}
						className='bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg flex items-center gap-2 shadow-md transition-all'>
						<FaArrowLeft /> Back
					</button>
				</div>

				{/* ✅ Main Box */}
				<div className='bg-white w-full max-w-3xl rounded-2xl shadow-xl border border-gray-200 p-10 text-center'>
					<div className='flex flex-col items-center mb-6'>
						<FaClock className='text-5xl text-blue-600 mb-3' />
						<h2 className='text-2xl font-semibold text-gray-800'>
							Clock In / Clock Out
						</h2>
						<p className='text-gray-500 text-sm mt-1'>{today}</p>
					</div>
					{/* ✅ Clock In / Clock Out Buttons */}
					<div className='space-y-5 flex flex-col items-center'>
						{/* ✅ Clock In Button */}
						<button
							onClick={handleClockIn}
							disabled={
								todayStatus?.status === "Clocked In" ||
								todayStatus?.status === "Clocked Out"
							}
							className={`mt-3 px-5 py-2 rounded-lg text-white transition ${
								todayStatus?.status === "Clocked In" ||
								todayStatus?.status === "Clocked Out"
									? "bg-green-400 cursor-not-allowed"
									: "bg-green-600 hover:bg-green-700"
							}`}>
							{todayStatus?.status === "Clocked In"
								? "Clocked In"
								: todayStatus?.status === "Clocked Out"
								? "Clocked In (Done)"
								: "Clock In"}
						</button>

						{/* ✅ Clock Out Button */}
						<button
							onClick={handleClockOut}
							disabled={
								!todayStatus?.status ||
								todayStatus?.status === "Clocked Out" ||
								todayStatus?.status === "Absent" ||
								todayStatus?.status === "Pending" ||
								// HR can reactivate clockout using this flag
								(todayStatus?.status !== "Clocked In" &&
									!todayStatus?.reactivateByHR)
							}
							className={`mt-3 px-5 py-2 rounded-lg text-white transition ${
								!todayStatus?.status ||
								todayStatus?.status === "Absent" ||
								todayStatus?.status === "Pending"
									? "bg-gray-400 cursor-not-allowed"
									: todayStatus?.status === "Clocked Out"
									? "bg-red-400 cursor-not-allowed"
									: todayStatus?.reactivateByHR
									? "bg-yellow-500 hover:bg-yellow-600"
									: "bg-red-600 hover:bg-red-700"
							}`}>
							{todayStatus?.status === "Clocked Out"
								? "Clocked Out"
								: todayStatus?.reactivateByHR
								? "Clock Out (Reactivated)"
								: "Clock Out"}
						</button>

						{/* ✅ Optional: Message when both disabled */}
						{todayStatus?.status === "Clocked Out" && (
							<p className='text-gray-600 text-sm mt-2'>
								You’ve completed today’s attendance.
							</p>
						)}
					</div>

					<div className='mt-10 text-gray-600 text-sm italic'>
						Your attendance is automatically recorded for HR review.
					</div>
				</div>
			</div>
		</>
	);
};

export default ClockInClockOut;
