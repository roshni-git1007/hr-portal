import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import {
	fetchEmployees,
	addEmployee,
	deleteEmployee,
	updateEmployee,
} from "../axios/employeeSlice";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

//Common validation function
export const validateEmployee = (formData, isEdit = false) => {
	const errors = {};

	if (!formData.name?.trim()) errors.name = "Name is required";

	if (!formData.email?.trim()) errors.email = "Email is required";
	else if (!/\S+@\S+\.\S+/.test(formData.email))
		errors.email = "Invalid email format";

	//only check password if it's provided or if not editing
	if (!isEdit) {
		if (!formData.password?.trim()) {
			errors.password = "Password is required";
		} else if (formData.password.trim().length < 5) {
			errors.password = "Password must be at least 5 characters";
		}
	}

	if (!formData.designation?.trim())
		errors.designation = "Designation is required";

	if (!formData.department?.trim())
		errors.department = "Department is required";

	return errors;
};

const HRDashboard = () => {
	const dispatch = useDispatch();
	const { list, status } = useSelector((state) => state.employees);
	const navigate = useNavigate();

	useEffect(() => {
		dispatch(fetchEmployees());
	}, [dispatch]);

	const handleAddEmployee = () => {
		Swal.fire({
			title: "Add New Employee",
			html: `<input id="emp-name" class="swal2-input" placeholder="Name">
      <input id="emp-email" class="swal2-input" placeholder="Email">
      <input id="emp-password" class="swal2-input" placeholder="Password" type="password">
      <input id="emp-dept" class="swal2-input" placeholder="Department">
      <input id="emp-desig" class="swal2-input" placeholder="Designation">`,
			focusConfirm: false,
			showCancelButton: true,
			confirmButtonText: "Add",
			cancelButtonText: "Cancel",
			confirmButtonColor: "#2563eb",
			cancelButtonColor: "#6b7280",
			preConfirm: () => {
				const name = document.getElementById("emp-name").value.trim();
				const email = document.getElementById("emp-email").value.trim();
				const password = document.getElementById("emp-password").value.trim();
				const department = document.getElementById("emp-dept").value.trim();
				const designation = document.getElementById("emp-desig").value.trim();

				const formData = { name, email, password, department, designation };
				const validationErrors = validateEmployee(formData);

				if (Object.keys(validationErrors).length > 0) {
					const messages = Object.values(validationErrors).join("<br>");
					Swal.showValidationMessage(messages);
					return false;
				}

				return {
					name,
					email,
					password,
					department,
					designation,
				};
			},
		}).then((result) => {
			if (result.isConfirmed && result.value) {
				dispatch(addEmployee(result.value));
				Swal.fire({
					icon: "success",
					title: "Employee Added",
					text: `${result.value.name} has been added successfully.`,
					timer: 1800,
					showConfirmButton: false,
				});
			}
		});
	};

	const handleDelete = (employee) => {
		Swal.fire({
			title: `Delete ${employee.name}?`,
			text: "This action cannot be undone!",
			icon: "warning",
			showCancelButton: true,
			confirmButtonColor: "#d33",
			cancelButtonColor: "#3085d6",
			confirmButtonText: "Yes, delete it!",
		}).then((result) => {
			if (result.isConfirmed) {
				dispatch(deleteEmployee(employee.id));
				Swal.fire("Deleted!", `${employee.name} has been deleted.`, "success");
			}
		});
	};

	const handleEdit = (employee) => {
		Swal.fire({
			title: "Edit Employee",
			html: `
      <input id="emp-name" class="swal2-input" placeholder="Name" value="${employee.name}">
      <input id="emp-email" class="swal2-input" placeholder="Email" value="${employee.email}">
      <input id="emp-dept" class="swal2-input" placeholder="Department" value="${employee.department}">
      <input id="emp-desig" class="swal2-input" placeholder="Designation" value="${employee.designation}">
    `,
			focusConfirm: false,
			showCancelButton: true,
			confirmButtonText: "Save",
			cancelButtonText: "Cancel",
			confirmButtonColor: "#2563eb",
			cancelButtonColor: "#6b7280",
			preConfirm: () => {
				const name = document.getElementById("emp-name").value.trim();
				const email = document.getElementById("emp-email").value.trim();
				const department = document.getElementById("emp-dept").value.trim();
				const designation = document.getElementById("emp-desig").value.trim();

				const formData = { name, email, department, designation };
				const validationErrors = validateEmployee(formData, true);

				if (Object.keys(validationErrors).length > 0) {
					const messages = Object.values(validationErrors).join("<br>");
					Swal.showValidationMessage(messages);
					return false;
				}
				return {
					...employee,
					id: employee.id,
					name,
					email,
					department,
					designation,
				};
			},
		}).then((result) => {
			if (result.isConfirmed && result.value) {
				dispatch(updateEmployee(result.value));
				Swal.fire({
					icon: "success",
					title: "Updated Successfully",
					text: `${result.value.name}'s profile has been updated.`,
					timer: 1800,
					showConfirmButton: false,
				});
			}
		});
	};

	return (
		<div className='min-h-screen bg-gradient-to-r from-blue-100 to-indigo-200 p-10'>
			<h2 className='text-2xl font-semibold mb-4 text-center'>
				Employee Management
			</h2>
			<button
				onClick={() => navigate("/hr-dashboard")}
				className='absolute top-24 left-11 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 shadow-lg'>
				← Back
			</button>

			<div className='flex justify-between items-center mb-4'>
				<h2 className='text-2xl font-semibold'>Employee List</h2>
				<button
					onClick={handleAddEmployee}
					className='bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition'>
					+ Add Employee
				</button>
			</div>

			{status === "loading" ? (
				<p className='text-center'>Loading employees...</p>
			) : (
				<table className='w-full bg-white rounded-2xl overflow-hidden shadow-xxl'>
					<thead className='bg-indigo-300'>
						<tr>
							<th className='py-2 px-4 border-b'>Name</th>
							<th className='py-2 px-4 border-b'>Email</th>
							<th className='py-2 px-4 border-b'>Designation</th>
							<th className='py-2 px-4 border-b'>Department</th>
							<th className='py-2 px-4 border-b text-center'>Actions</th>
						</tr>
					</thead>
					<tbody>
						{list.map((emp) => (
							<tr
								key={emp.id}
								className='text-center hover:bg-gray-50 transition'>
								<td className='py-2 px-4 border-b'>{emp.name}</td>
								<td className='py-2 px-4 border-b'>{emp.email}</td>
								<td className='py-2 px-4 border-b'>{emp.designation}</td>
								<td className='py-2 px-4 border-b'>{emp.department}</td>
								<td className='py-2 px-4 border-b'>
									<div className='flex justify-center items-center gap-4'>
										<button
											onClick={() => handleEdit(emp)}
											className='p-2 transition text-yellow-500 hover:text-yellow-600'
											title='Edit Employee'>
											<FaEdit size={18} />
										</button>
										<button
											onClick={() => handleDelete(emp)}
											className='p-2 transition text-red-500 hover:text-red-700'
											title='Delete Employee'>
											<FaTrashAlt size={18} />
										</button>
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			)}
		</div>
	);
};
export default HRDashboard;
