import { handleChangePassword } from "../app/changePassword";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    navigate("/");
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleEditProfile = () => {
    Swal.fire({
      title: "Edit Profile",
      html: `
        <input id="emp-name" class="swal2-input" placeholder="Name" value="${user.name}">
        <input id="emp-email" class="swal2-input" placeholder="Email" value="${user.email}" readonly>
        <input id="emp-dept" class="swal2-input" placeholder="Department" value="${user.department}">
        <input id="emp-desig" class="swal2-input" placeholder="Designation" value="${user.designation}">
        <input id="emp-password" type="password" class="swal2-input" placeholder="New Password (optional)">
      `,
      showCancelButton: true,
      confirmButtonText: "Save",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#6b7280",
      preConfirm: () => {
        const name = document.getElementById("emp-name").value.trim();
        const department = document.getElementById("emp-dept").value.trim();
        const designation = document.getElementById("emp-desig").value.trim();
        const password = document.getElementById("emp-password").value.trim();

        if (!name || !department || !designation) {
          Swal.showValidationMessage("Name, Department and Designation are required");
          return false;
        }

        return { name, department, designation, password };
      },
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        const updatedUser = {
          ...user,
          name: result.value.name,
          department: result.value.department,
          designation: result.value.designation,
          password: result.value.password || user.password,
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));

        Swal.fire({
          icon: "success",
          title: "Profile Updated",
          text: "Your profile has been updated successfully!",
          timer: 1800,
          showConfirmButton: false,
        });

        window.location.reload();
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-100 to-indigo-200 p-10">
      {/* Header */}
      <header className="flex justify-between items-center bg-white shadow-md rounded-xl p-6 mb-8">
        <h1 className="text-3xl font-bold text-blue-700">
          Employee Dashboard
        </h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg transition"
        >
          Logout
        </button>
      </header>

      {/* Main Content */}
      <div className="bg-white rounded-2xl shadow-xl p-10 max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Profile Picture */}
          <div className="flex flex-col items-center">
            <div className="w-32 h-32 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500 flex items-center justify-center text-white text-4xl font-semibold shadow-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h2 className="mt-4 text-2xl font-semibold text-gray-800">
              {user.name}
            </h2>
            <p className="text-gray-500">{user.designation}</p>
          </div>

          {/* Info Section */}
          <div className="flex-1 w-full">
            <h3 className="text-xl font-semibold text-blue-600 mb-4 border-b pb-2">
              Profile Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-gray-500 text-sm">Email</p>
                <p className="text-gray-800 font-medium">{user.email}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Department</p>
                <p className="text-gray-800 font-medium">{user.department}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Designation</p>
                <p className="text-gray-800 font-medium">{user.designation}</p>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={handleEditProfile}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-lg transition"
              >
                Edit Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;