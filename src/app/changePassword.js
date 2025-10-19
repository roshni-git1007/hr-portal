import Swal from "sweetalert2";

export const handleChangePassword = async (user, updateUserInDB) => {
  Swal.fire({
    title: "Change Password",
    html: `
      <input id="current-pass" type="password" class="swal2-input" placeholder="Current Password">
      <input id="new-pass" type="password" class="swal2-input" placeholder="New Password">
      <input id="confirm-pass" type="password" class="swal2-input" placeholder="Confirm New Password">
    `,
    showCancelButton: true,
    confirmButtonText: "Update Password",
    cancelButtonText: "Cancel",
    confirmButtonColor:  "#2563eb",
    cancelButtonColor: "#6b7280",
    preConfirm: () => {
      const current = document.getElementById("current-pass").value.trim();
      const newPass = document.getElementById("new-pass").value.trim();
      const confirm = document.getElementById("confirm-pass").value.trim();

      if (!current || !newPass || !confirm) {
        Swal.showValidationMessage("All fields are required");
        return false;
      }
      if (current !== user.password) {
        Swal.showValidationMessage("Current password is incorrect");
        return false;
      }
      if (newPass !== confirm) {
        Swal.showValidationMessage("New passwords do not match");
        return false;
      }
      if (newPass.length < 5) {
        Swal.showValidationMessage("New password must be at least 5 characters long");
        return false;
      }

      return newPass;
    },
  }).then(async (result) => {
    if (result.isConfirmed && result.value) {
      const newPassword = result.value;
      const updatedUser = { ...user, password: newPassword };

      // Update in backend (through passed function)
      await updateUserInDB(updatedUser);

      // Update localStorage
      localStorage.setItem("user", JSON.stringify(updatedUser));

      Swal.fire({
        icon: "success",
        title: "Password Updated",
        text: "Your password has been changed successfully.",
        timer: 1800,
        showConfirmButton: false,
      });
    }
  });
};