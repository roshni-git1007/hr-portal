import React, { useEffect, useState } from "react";
import { FaArrowLeft, FaEdit } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import axios from "../axios/axios";
import { format } from "date-fns";
import { useNotifications } from "../utiliyComponents/NotificationContext";

const HRclockin = () => {
	const navigate = useNavigate();
	const [clockins, setClockins] = useState([]);
	const [loading, setLoading] = useState(true);
	const [selectedEmp, setSelectedEmp] = useState(null);
	const [editMode, setEditMode] = useState(null);
	const [newClockOutTime, setNewClockOutTime] = useState("");
	const [viewMode, setViewMode] = useState("all");
	const today = new Date().toISOString().split("T")[0];
	const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

	const { setCounts } = useNotifications();

	// Fetch clock-in data
	// useEffect(() => {
	// 	const fetchClockins = async () => {
	// 		try {
	// 			const res = await axios.get("/clockins");
	// 			setClockins(res.data || []);
	// 		} catch (err) {
	// 			console.error("Error fetching clockins:", err);
	// 		} finally {
	// 			setLoading(false);
	// 		}
	// 	};
	// 	fetchClockins();
	// }, []);

	useEffect(() => {
		const fetchClockins = async () => {
			try {
				const res = await axios.get("/clockins");
				setClockins(res.data || []);

				// mark unseen ones as viewed (do this only when HR opens the page)
				const unseen = (res.data || []).filter((c) => !c.viewedByHR);
				if (unseen.length > 0) {
					await Promise.all(
						unseen.map((entry) =>
							axios.patch(`/clockins/${entry.id}`, { viewedByHR: true })
						)
					);
				}
			} catch (err) {
				console.error("Error fetching or marking clockins:", err);
			} finally {
				setLoading(false);
			}
		};

		fetchClockins();
	}, []);

	// Summary
	const summary = {
		clockedIn: clockins.filter((e) => e.status === "Clocked In").length,
		clockedOut: clockins.filter((e) => e.status === "Clocked Out").length,
		absent: clockins.filter((e) => e.status === "Absent").length,
		late: clockins.filter((e) => e.isLate).length,
	};
	// 🔹 Update clock-out time
	const handleUpdateClockOutTime = async () => {
		if (!newClockOutTime || !selectedEmp) return;

		try {
			const updatedClockOut = new Date(selectedEmp.date);
			const [hours, minutes] = newClockOutTime.split(":");
			updatedClockOut.setHours(hours, minutes);

			await axios.patch(`/clockins/${selectedEmp.id}`, {
				clockOutTime: updatedClockOut.toISOString(),
			});

			// 🔹 Update UI instantly without needing refresh
			setClockins((prev) =>
				prev.map((emp) =>
					emp.id === selectedEmp.id
						? {
								...emp,
								clockOutTime: updatedClockOut.toISOString(),
								status: "Clocked Out",
						  }
						: emp
				)
			);

			Swal.fire({
				icon: "success",
				title: "Clock-Out Updated!",
				text: "Clock-out time updated successfully.",
				showConfirmButton: false,
				timer: 2000, // auto close after 2 seconds
				timerProgressBar: true,
			}).then(() => {
				setSelectedEmp(null);
				setEditMode(null);
				setNewClockOutTime("");
			});
		} catch (err) {
			console.error("Error updating clock-out time:", err);
			Swal.fire({
				icon: "error",
				title: "Update Failed",
				text: "Failed to update clock-out time. Please try again.",
				showConfirmButton: false,
				timer: 2500, // auto close after 2.5 seconds
				timerProgressBar: true,
			});
		}
	};

	// 🔹 Toggle clock-out status
	const handleToggleClockoutStatus = async () => {
		if (!selectedEmp) return;

		try {
			const today = new Date().toISOString().split("T")[0]; // e.g. "2025-10-14"
			const empDate = new Date(selectedEmp.date).toISOString().split("T")[0];

			// 🛑 Check date match
			if (today !== empDate) {
				alert(
					`You can only toggle clock-out status for today's date (${today}).`
				);
				return;
			}

			// Determine new status
			const newStatus =
				selectedEmp.status === "Clocked Out" ? "Clocked In" : "Clocked Out";

			// Update in backend
			await axios.patch(`/clockins/${selectedEmp.id}`, {
				status: newStatus,
			});

			// Update in UI instantly
			setClockins((prev) =>
				prev.map((emp) =>
					emp.id === selectedEmp.id ? { ...emp, status: newStatus } : emp
				)
			);

			// Notify HR
			Swal.fire({
				icon: "success",
				title: "Status Updated!",
				text: `Employee "${selectedEmp.name}" status updated to "${newStatus}" successfully!`,
				showConfirmButton: false,
				timer: 2000,
				timerProgressBar: true,
			}).then(() => {
				// Close modal after alert disappears
				setSelectedEmp(null);
				setEditMode(null);
			});
		} catch (err) {
			console.error("Error updating clock-out status:", err);
			alert("Failed to update employee status.");
		}
	};

	// Mark viewed
	useEffect(() => {
		const markViewed = async () => {
			const unseen = clockins.filter((e) => !e.viewedByHR);
			if (unseen.length === 0) return;

			try {
				await Promise.all(
					unseen.map((entry) =>
						axios.patch(`/clockins/${entry.id}`, { viewedByHR: true })
					)
				);

				// Recalculate notification counts after marking viewed
				setCounts((prev) => ({ ...prev, clockins: 0 }));
			} catch (err) {
				console.error("Error marking clock-ins as viewed:", err);
			}
		};

		if (clockins.length > 0) markViewed();
	}, [clockins]);

	if (loading) return <div className='p-6'>Loading Clock-ins...</div>;

	const filteredClockins =
		viewMode === "today"
			? clockins.filter((c) => c.date === today)
			: viewMode === "yesterday"
			? clockins.filter((c) => c.date === yesterday)
			: clockins;

	// ✅ Sort newest dates first
	const sortedClockins = [...filteredClockins].sort(
		(a, b) => new Date(b.date) - new Date(a.date)
	);
	return (
		<div className='p-6 bg-gray-50 min-h-screen'>
			{/* 🔙 Header */}
			<div className='flex items-center mb-8'>
				<button
					onClick={() => navigate("/hr-dashboard")}
					className='flex items-center text-gray-700 hover:text-gray-900 transition'>
					<FaArrowLeft className='mr-2' />
					<span className='font-medium'>Back</span>
				</button>
				<h2 className='text-2xl font-semibold flex-1 text-center text-gray-800'>
					Employee Clock-in Records
				</h2>
			</div>

			{/*  Summary */}
			<div className='grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 text-center'>
				<div className='bg-green-100 text-green-800 p-4 rounded-lg shadow font-semibold'>
					✅ Clocked In: {summary.clockedIn}
				</div>
				<div className='bg-blue-100 text-blue-800 p-4 rounded-lg shadow font-semibold'>
					🕔 Clocked Out: {summary.clockedOut}
				</div>
				<div className='bg-red-100 text-red-800 p-4 rounded-lg shadow font-semibold'>
					❌ Absent: {summary.absent}
				</div>
				<div className='bg-yellow-100 text-yellow-800 p-4 rounded-lg shadow font-semibold'>
					⏰ Late: {summary.late}
				</div>
			</div>

			{/* 🔹 View Mode Filter */}
			<div className='flex items-center justify-between mb-4'>
				<h2 className='text-xl font-semibold text-gray-800'>
					Employee Clock-in Records
				</h2>

				<select
					value={viewMode}
					onChange={(e) => setViewMode(e.target.value)}
					className='border border-black-300 rounded-lg px-3 py-2 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none'>
					<option value='today'>Today</option>
					<option value='yesterday'>Yesterday</option>
					<option value='all'>All</option>
				</select>
			</div>

			{/* Table */}
			<div className='overflow-x-auto bg-white shadow-md rounded-xl'>
				<table className='w-full text-sm text-left text-gray-700'>
					<thead className='bg-gray-100 text-gray-800 text-sm uppercase'>
						<tr>
							<th className='px-6 py-3'>Employee</th>
							<th className='px-6 py-3'>Date</th>
							<th className='px-6 py-3'>Clock In</th>
							<th className='px-6 py-3'>Clock Out</th>
							<th className='px-6 py-3'>Status</th>
							<th className='px-6 py-3'>Late</th>
							<th className='px-6 py-3 text-center'>Action</th>
						</tr>
					</thead>
					<tbody>
						{sortedClockins.map((emp, index) => (
							<tr
								key={emp.id}
								className={`border-b ${
									index % 2 === 0 ? "bg-white" : "bg-gray-50"
								} hover:bg-blue-50`}>
								<td className='px-6 py-3 font-medium text-gray-900'>
									{emp.name}
								</td>
								<td className='px-6 py-3'>
									{format(new Date(emp.date), "PPP")}
								</td>
								<td className='px-6 py-3'>
									{emp.clockInTime
										? format(new Date(emp.clockInTime), "p")
										: "—"}
								</td>
								<td className='px-6 py-3'>
									{emp.clockOutTime
										? format(new Date(emp.clockOutTime), "p")
										: "—"}
								</td>
								<td className='px-6 py-3'>
									{emp.status === "Clocked Out" && (
										<span className='text-green-600 font-semibold'>
											Clocked Out
										</span>
									)}
									{emp.status === "Clocked In" && (
										<span className='text-blue-600 font-semibold'>
											Clocked In
										</span>
									)}
									{emp.status === "Absent" && (
										<span className='text-red-600 font-semibold'>Absent</span>
									)}
								</td>
								<td className='px-6 py-3'>
									{emp.isLate ? (
										<span className='text-yellow-600 font-semibold'>Yes</span>
									) : (
										"No"
									)}
								</td>
								<td className='px-6 py-3 text-center'>
									{emp.status === "Clocked Out" && (
										<button
											onClick={() => {
												setSelectedEmp(emp);
												setEditMode(null); // reset selection each time modal opens
											}}
											className='text-blue-600 hover:text-blue-800 font-medium'>
											Edit Clock-Out
										</button>
									)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* 🪟 Modal */}
			{selectedEmp && (
				<div className='fixed inset-0 flex items-center justify-center bg-black/30 z-50'>
					<div className='bg-white p-6 rounded-lg shadow-lg w-96'>
						{!editMode ? (
							<>
								<h2 className='text-lg font-semibold mb-4 text-gray-800'>
									What do you want to change for {selectedEmp.name}?
								</h2>
								<div className='flex justify-around'>
									<button
										onClick={() => setEditMode("time")}
										className='px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'>
										Clock-Out Time
									</button>
									<button
										onClick={() => setEditMode("status")}
										className='px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700'>
										Clock-Out Status
									</button>
								</div>
								<button
									onClick={() => setSelectedEmp(null)}
									className='mt-4 text-gray-500 hover:text-gray-700'>
									Cancel
								</button>
							</>
						) : editMode === "time" ? (
							<>
								<h2 className='text-lg font-semibold mb-4 text-gray-800'>
									Update Clock-Out Time
								</h2>
								<input
									type='time'
									value={newClockOutTime}
									onChange={(e) => setNewClockOutTime(e.target.value)}
									className='border border-gray-300 rounded px-3 py-2 w-full mb-4'
								/>
								<div className='flex justify-between'>
									<button
										onClick={() => handleUpdateClockOutTime()}
										className='bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700'>
										Save
									</button>
									<button
										onClick={() => setEditMode(null)}
										className='text-gray-500 hover:text-gray-700'>
										Back
									</button>
								</div>
							</>
						) : (
							<div className='fixed inset-0 flex items-center justify-center bg-opacity-30 z-50'>
								<div className='bg-white p-6 rounded-lg shadow-xl w-96'>
									<h2 className='text-xl font-semibold mb-4 text-gray-800'>
										Toggle Clock-Out Status
									</h2>

									<p className='mb-2 text-gray-700'>
										<strong>Employee:</strong> {selectedEmp.name}
									</p>
									<p className='mb-4 text-gray-700'>
										<strong>Current Status:</strong> {selectedEmp.status}
									</p>

									{(() => {
										const today = new Date().toISOString().split("T")[0];
										const empDate = new Date(selectedEmp.date)
											.toISOString()
											.split("T")[0];

										if (today !== empDate) {
											return (
												<p className='text-sm text-red-600 bg-red-100 p-3 rounded-md mb-4'>
													⚠️ You can only toggle clock-out status on the same
													day as the record.
												</p>
											);
										}

										return (
											<button
												onClick={handleToggleClockoutStatus}
												className='bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition w-full mb-3'>
												Toggle Status
											</button>
										);
									})()}

									<button
										onClick={() => {
											setSelectedEmp(null);
											setEditMode(null);
										}}
										className='bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 w-full transition'>
										Back
									</button>
								</div>
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
};

export default HRclockin;
