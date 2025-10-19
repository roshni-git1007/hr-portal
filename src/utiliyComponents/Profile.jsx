import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserData, updateUserProfile } from "../axios/userdataSlice";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const Profile = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();

	const user = useSelector((state) => state.auth.user);
	const { user: userData, status } = useSelector((state) => state.userData);

	const [formData, setFormData] = useState({
		name: "",
		email: "",
		department: "",
		designation: "",
		joiningDate: "",
	});

	useEffect(() => {
		if (user) {
			const role = user.role === "hr" ? "hr" : "employees";
			console.log(role, user.id);
			dispatch(fetchUserData({ role, id: user.id }));
		}
	}, [dispatch, user]);

	useEffect(() => {
		if (userData) {
			setFormData({
				name: userData.name || "",
				email: userData.email || "",
				department: userData.department || "",
				designation: userData.designation || "",
				joiningDate: userData.joiningDate || "",
			});
		}
	}, [userData]);

	const handleBack = () => {
		navigate(user.role === "hr" ? "/hr-dashboard" : "/employee-dashboard");
	};

	const handleEdit = async () => {
		await Swal.fire({
			title: "Edit Profile",
			html: `
      <div style="display: flex; flex-direction: column; gap: 8px; align-items: center;">
        <input 
          id="swal-name" 
          class="swal2-input" 
          placeholder="Name" 
          value="${formData.name}" 
          style="width: 80%; font-size: 14px; padding: 6px 10px;"
        >
        <input 
          id="swal-email" 
          class="swal2-input" 
          placeholder="Email" 
          value="${formData.email}" 
          disabled 
          style="width: 80%; font-size: 14px; padding: 6px 10px; background: #f3f4f6; color: #6b7280;"
        >
        <input 
          id="swal-join" 
          class="swal2-input" 
          placeholder="Joining Date" 
          value="${formData.joiningDate}" 
          disabled 
          style="width: 80%; font-size: 14px; padding: 6px 10px; background: #f3f4f6; color: #6b7280;"
        >
      </div>
    `,
			width: 400, // keeps modal compact
			padding: "1.2em",
			focusConfirm: false,
			showCancelButton: true,
			confirmButtonText: "Save",
			cancelButtonText: "Cancel",
			confirmButtonColor: "#2563eb",
			cancelButtonColor: "#6b7280",
			preConfirm: () => {
				const name = document.getElementById("swal-name").value.trim();

				if (!name) {
					Swal.showValidationMessage("Name cannot be empty!");
					return false;
				}

				return { name };
			},
		}).then(async (result) => {
			if (result.isConfirmed && result.value) {
				const updatedData = { ...formData, name: result.value.name };
				const role = user.role === "hr" ? "hr" : "employees";

				try {
					await dispatch(updateUserProfile({ role, id: user.id, updatedData }));
					Swal.fire({
						icon: "success",
						title: "Profile Updated",
						text: "Your profile has been updated successfully.",
						confirmButtonColor: "#2563eb",
					});
				} catch (error) {
					Swal.fire({
						icon: "error",
						title: "Update Failed",
						text: "Something went wrong while updating your profile.",
						confirmButtonColor: "#dc2626",
					});
				}
			}
		});
	};

	if (status === "loading")
		return <div className='text-center mt-10'>Loading profile...</div>;

	return (
		<div className='min-h-screen flex flex-col items-center bg-gray-50 py-10 px-4'>
			<div className='w-full max-w-3xl bg-white rounded-xl shadow-md p-6 relative'>
				{/* Back Button */}
				<div className='w-full max-w-md mb-4'>
					<button
						onClick={() =>
							navigate(user.role === "hr" ? "/hr-dashboard" : "/employee-dashboard")
						}
						className='flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200'>
						← Back
					</button>
				</div>
				<h2 className='text-2xl font-semibold text-blue-700 text-center mb-6'>
					Profile Details
				</h2>

				<div className='space-y-5'>
					<div>
						<label className='block text-gray-700 font-medium'>Name</label>
						<input
							type='text'
							value={formData.name}
							disabled
							className='w-full p-2 border rounded-lg bg-gray-100 cursor-not-allowed'
						/>
					</div>

					<div>
						<label className='block text-gray-700 font-medium'>Email</label>
						<input
							type='email'
							value={formData.email}
							disabled
							className='w-full p-2 border rounded-lg bg-gray-100 cursor-not-allowed'
						/>
					</div>

					{user.role !== "hr" && (
						<>
							<div>
								<label className='block text-gray-700 font-medium'>
									Department
								</label>
								<input
									type='text'
									value={formData.department}
									disabled
									className='w-full p-2 border rounded-lg bg-gray-100 cursor-not-allowed'
								/>
							</div>

							<div>
								<label className='block text-gray-700 font-medium'>
									Designation
								</label>
								<input
									type='text'
									value={formData.designation}
									disabled
									className='w-full p-2 border rounded-lg bg-gray-100 cursor-not-allowed'
								/>
							</div>
						</>
					)}

					<div>
						<label className='block text-gray-700 font-medium'>
							Joining Date
						</label>
						<input
							type='date'
							value={formData.joiningDate}
							disabled
							className='w-full p-2 border rounded-lg bg-gray-100 cursor-not-allowed'
						/>
					</div>

					<div className='flex justify-end mt-6'>
						<button
							onClick={handleEdit}
							className='px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700'>
							Edit Profile
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Profile;
