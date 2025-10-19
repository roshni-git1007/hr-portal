// src/HRcomponents/HRLeaveApprovals.jsx
import React, { useEffect, useState } from "react";
import axios from "../axios/axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const HRmanageLeave = () => {
	const [leaves, setLeaves] = useState([]);
	const [filterStatus, setFilterStatus] = useState("All");
	const [filterName, setFilterName] = useState("");
	const [loading, setLoading] = useState(true);
	const navigate = useNavigate();

	// Fetch all leave data
	useEffect(() => {
		const fetchLeaves = async () => {
			try {
				const res = await axios.get("/leaves");
				setLeaves(res.data.reverse()); // newest first
			} catch (err) {
				console.error("Error fetching leave data:", err);
			} finally {
				setLoading(false);
			}
		};
		fetchLeaves();
	}, []);

	// Approve / Reject functions
	const handleStatusChange = async (leave, newStatus) => {
		const result = await Swal.fire({
			title: `Are you sure you want to ${
				newStatus === "Approved" ? "approve" : "reject"
			} the leave of ${leave.employeeName} from ${leave.startDate} to ${
				leave.endDate
			}?`,
			icon: "question",
			showCancelButton: true,
			confirmButtonText: "Yes",
			cancelButtonText: "No",
		});

		if (!result.isConfirmed) return;

		try {
			await axios.patch(`/leaves/${leave.id}`, { status: newStatus });
			setLeaves((prev) =>
				prev.map((l) => (l.id === leave.id ? { ...l, status: newStatus } : l))
			);
			Swal.fire({
				icon: "success",
				title: `Leave ${newStatus}!`,
				timer: 1500,
				showConfirmButton: false,
			});
		} catch (err) {
			console.error(`Error updating leave status:`, err);
			Swal.fire("Error", "Failed to update leave status", "error");
		}
	};

	// Filtering logic
	const filteredLeaves = leaves.filter((leave) => {
		const matchesStatus =
			filterStatus === "All" || leave.status === filterStatus;
		const matchesName = leave.employeeName
			?.toLowerCase()
			.includes(filterName.toLowerCase());
		return matchesStatus && matchesName;
	});

	return (
		<div className='p-6 bg-gray-50 min-h-screen'>
			{/* Back Button */}
			<button
				onClick={() => navigate("/hr-dashboard")}
				className='mb-4 bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition'>
				← Back
			</button>

			<div className='bg-white rounded-xl shadow-md p-6 border border-gray-200'>
				<h2 className='text-2xl font-semibold text-gray-800 mb-6'>
					Leave Approvals
				</h2>

				{/* Filters */}
				<div className='flex flex-col md:flex-row md:items-center md:space-x-4 mb-6'>
					<div>
						<label className='text-gray-600 text-sm mr-2'>
							Filter by Status:
						</label>
						<select
							className='border border-gray-300 rounded-md px-3 py-2'
							value={filterStatus}
							onChange={(e) => setFilterStatus(e.target.value)}>
							<option>All</option>
							<option>Pending</option>
							<option>Approved</option>
							<option>Rejected</option>
						</select>
					</div>

					<div className='mt-3 md:mt-0'>
						<label className='text-gray-600 text-sm mr-2'>
							Search by Name:
						</label>
						<input
							type='text'
							placeholder='Enter employee name'
							className='border border-gray-300 rounded-md px-3 py-2'
							value={filterName}
							onChange={(e) => setFilterName(e.target.value)}
						/>
					</div>
				</div>

				{/* Table */}
				{loading ? (
					<p className='text-gray-500 text-center'>Loading leave data...</p>
				) : filteredLeaves.length === 0 ? (
					<p className='text-gray-500 text-center'>No leave requests found.</p>
				) : (
					<div className='overflow-x-auto'>
						<table className='w-full border border-gray-200'>
							<thead className='bg-gray-100 text-gray-700'>
								<tr>
									<th className='py-2 px-4 text-left'>Employee Name</th>
									<th className='py-2 px-4 text-left'>Type</th>
									<th className='py-2 px-4 text-left'>Dates</th>
									<th className='py-2 px-4 text-left'>Reason</th>
									<th className='py-2 px-4 text-left'>Status</th>
									<th className='py-2 px-4 text-center'>Action</th>
								</tr>
							</thead>
							<tbody>
								{filteredLeaves.map((leave) => (
									<tr
										key={leave.id}
										className='border-t border-gray-200 hover:bg-gray-50 transition'>
										<td className='py-2 px-4'>{leave.employeeName}</td>
										<td className='py-2 px-4'>{leave.type}</td>
										<td className='py-2 px-4'>
											{leave.startDate} → {leave.endDate}
										</td>
										<td className='py-2 px-4'>{leave.reason}</td>
										<td className='py-2 px-4'>
											<span
												className={`px-3 py-1 rounded-full text-sm font-medium ${
													leave.status === "Approved"
														? "bg-green-100 text-green-700"
														: leave.status === "Rejected"
														? "bg-red-100 text-red-700"
														: "bg-yellow-100 text-yellow-700"
												}`}>
												{leave.status}
											</span>
										</td>
										<td className='py-2 px-4 text-center space-x-2'>
											<button
												onClick={() => handleStatusChange(leave, "Approved")}
												disabled={leave.status !== "Pending"}
												className={`px-4 py-1 rounded-md text-white ${
													leave.status === "Pending"
														? "bg-green-600 hover:bg-green-700"
														: "bg-gray-300 cursor-not-allowed"
												}`}>
												Approve
											</button>
											<button
												onClick={() => handleStatusChange(leave, "Rejected")}
												disabled={leave.status !== "Pending"}
												className={`px-4 py-1 rounded-md text-white ${
													leave.status === "Pending"
														? "bg-red-600 hover:bg-red-700"
														: "bg-gray-300 cursor-not-allowed"
												}`}>
												Reject
											</button>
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

export default HRmanageLeave;
